import { useState, useEffect } from 'react'
import { Table, Card, Button, Space, Input, Select, Tag, Modal, Form, message, Switch, Popconfirm, Tree, Tooltip } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, UserSwitchOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'
import { userApi } from '../../api/user'
import { roleApi } from '../../api/role'
import dayjs from 'dayjs'
import './Manage.scss'

const UserManage = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState({ pageNum: 1, pageSize: 10 })
  const [modalVisible, setModalVisible] = useState(false)
  const [roleModalVisible, setRoleModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [roles, setRoles] = useState([])
  const [selectedRoleIds, setSelectedRoleIds] = useState([])
  const [form] = Form.useForm()

  useEffect(() => {
    fetchData()
    fetchRoles()
  }, [query])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await userApi.getPage(query)
      setData(res.data.list || [])
      setTotal(res.data.total || 0)
    } catch (error) {
      console.error('获取用户列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRoles = async () => {
    try {
      const res = await roleApi.getAll()
      setRoles(res.data || [])
    } catch (error) {
      console.error('获取角色列表失败:', error)
    }
  }

  const handleSearch = (values) => {
    setQuery({ ...query, ...values, pageNum: 1 })
  }

  const handleAdd = () => {
    setEditingUser(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingUser(record)
    form.setFieldsValue({
      ...record,
      roleIds: record.roles?.map(r => r.id) || []
    })
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await userApi.delete(id)
      message.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }

  const handleStatusChange = async (id, checked) => {
    try {
      await userApi.updateStatus(id, checked ? 1 : 0)
      message.success('状态更新成功')
      fetchData()
    } catch (error) {
      console.error('状态更新失败:', error)
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingUser) {
        await userApi.update(editingUser.id, values)
        message.success({ content: '更新成功', icon: <EditOutlined style={{ color: '#10b981' }} /> })
      } else {
        await userApi.create(values)
        message.success({ content: '创建成功', icon: <PlusOutlined style={{ color: '#10b981' }} /> })
      }
      setModalVisible(false)
      fetchData()
    } catch (error) {
      if (error?.errorFields) return // 表单校验失败，不额外提示
      console.error('提交失败:', error)
    }
  }

  const handleAssignRole = async (record) => {
    setEditingUser(record)
    try {
      const res = await userApi.getUserRoleIds(record.id)
      setSelectedRoleIds(res.data || [])
      setRoleModalVisible(true)
    } catch (error) {
      console.error('获取用户角色失败:', error)
    }
  }

  const handleRoleSubmit = async () => {
    try {
      await userApi.assignRoles(editingUser.id, selectedRoleIds)
      message.success('角色分配成功')
      setRoleModalVisible(false)
      fetchData()
    } catch (error) {
      console.error('角色分配失败:', error)
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70, align: 'center' },
    { title: '用户名', dataIndex: 'username', width: 120, ellipsis: true },
    { title: '昵称', dataIndex: 'nickname', width: 120, ellipsis: true },
    { 
      title: '邮箱', 
      dataIndex: 'email', 
      width: 180,
      ellipsis: true,
      render: (text) => text || <span style={{ color: 'rgba(255,255,255,0.3)' }}>-</span>
    },
    { 
      title: '手机号', 
      dataIndex: 'phone', 
      width: 130,
      render: (text) => (
        <span style={{ whiteSpace: 'nowrap' }}>
          {text || <span style={{ color: 'rgba(255,255,255,0.3)' }}>-</span>}
        </span>
      )
    },
    {
      title: '角色',
      dataIndex: 'roles',
      width: 150,
      render: (roles) => (
        <Space size={4} wrap>
          {roles?.length > 0 ? roles.map(role => (
            <Tag key={role.id} color="blue" style={{ margin: 0 }}>{role.roleName}</Tag>
          )) : <span style={{ color: 'rgba(255,255,255,0.3)' }}>-</span>}
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 80,
      align: 'center',
      render: (status, record) => (
        <Switch
          checked={status === 1}
          onChange={(checked) => handleStatusChange(record.id, checked)}
          disabled={record.username === 'admin'}
          size="small"
        />
      )
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 150,
      align: 'center',
      render: (text) => <span style={{ whiteSpace: 'nowrap' }}>{dayjs(text).format('YYYY-MM-DD HH:mm')}</span>
    },
    {
      title: '操作',
      width: 160,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="编辑">
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Tooltip title="分配角色">
            <Button type="link" size="small" icon={<UserSwitchOutlined />} onClick={() => handleAssignRole(record)} />
          </Tooltip>
          <Popconfirm
            title="确定删除该用户吗？"
            onConfirm={() => handleDelete(record.id)}
            disabled={record.username === 'admin'}
          >
            <Tooltip title="删除">
              <Button type="link" size="small" danger icon={<DeleteOutlined />} disabled={record.username === 'admin'} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <motion.div
      className="manage-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="search-card">
        <Form layout="inline" onFinish={handleSearch}>
          <Form.Item name="username">
            <Input placeholder="用户名" prefix={<SearchOutlined />} allowClear />
          </Form.Item>
          <Form.Item name="nickname">
            <Input placeholder="昵称" allowClear />
          </Form.Item>
          <Form.Item name="status">
            <Select placeholder="状态" allowClear style={{ width: 120 }}>
              <Select.Option value={1}>启用</Select.Option>
              <Select.Option value={0}>禁用</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">搜索</Button>
          </Form.Item>
          <Form.Item>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增用户</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card className="table-card">
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1150 }}
          pagination={{
            current: query.pageNum,
            pageSize: query.pageSize,
            total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, pageSize) => setQuery({ ...query, pageNum: page, pageSize })
          }}
        />
      </Card>

      <Modal
        title={editingUser ? '编辑用户' : '新增用户'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="username"
            label="用户名"
            rules={[
              { required: true, message: '请输入用户名' },
              { min: 3, max: 20, message: '用户名长度为3-20个字符' },
              { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线' }
            ]}
          >
            <Input disabled={!!editingUser} placeholder="请输入用户名" />
          </Form.Item>
          {!editingUser && (
            <Form.Item
              name="password"
              label="密码"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, max: 20, message: '密码长度为6-20个字符' }
              ]}
            >
              <Input.Password placeholder="请输入密码" />
            </Form.Item>
          )}
          <Form.Item name="nickname" label="昵称" rules={[{ max: 50, message: '昵称最多50个字符' }]}>
            <Input placeholder="请输入昵称" />
          </Form.Item>
          <Form.Item name="email" label="邮箱" rules={[{ type: 'email', message: '请输入正确的邮箱格式' }]}>
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="phone" label="手机号" rules={[{ pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }]}>
            <Input placeholder="请输入手机号" maxLength={11} />
          </Form.Item>
          <Form.Item name="roleIds" label="角色">
            <Select mode="multiple" placeholder="请选择角色">
              {roles.map(role => (
                <Select.Option key={role.id} value={role.id}>{role.roleName}</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="分配角色"
        open={roleModalVisible}
        onOk={handleRoleSubmit}
        onCancel={() => setRoleModalVisible(false)}
      >
        <Tree
          checkable
          checkedKeys={selectedRoleIds}
          onCheck={(keys) => setSelectedRoleIds(keys)}
          treeData={roles.map(role => ({
            key: role.id,
            title: role.roleName
          }))}
        />
      </Modal>
    </motion.div>
  )
}

export default UserManage
