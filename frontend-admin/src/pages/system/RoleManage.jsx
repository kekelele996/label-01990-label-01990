import { useState, useEffect } from 'react'
import { Table, Card, Button, Space, Input, Tag, Modal, Form, message, Popconfirm, Tree } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, SafetyOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'
import { roleApi } from '../../api/role'
import { permissionApi } from '../../api/permission'
import dayjs from 'dayjs'
import './Manage.scss'

const RoleManage = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState({ pageNum: 1, pageSize: 10 })
  const [modalVisible, setModalVisible] = useState(false)
  const [permModalVisible, setPermModalVisible] = useState(false)
  const [editingRole, setEditingRole] = useState(null)
  const [permissions, setPermissions] = useState([])
  const [selectedPermIds, setSelectedPermIds] = useState([])
  const [form] = Form.useForm()

  useEffect(() => {
    fetchData()
    fetchPermissions()
  }, [query])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await roleApi.getPage(query)
      setData(res.data.list || [])
      setTotal(res.data.total || 0)
    } catch (error) {
      console.error('获取角色列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPermissions = async () => {
    try {
      const res = await permissionApi.getTree()
      setPermissions(res.data || [])
    } catch (error) {
      console.error('获取权限列表失败:', error)
    }
  }

  const handleSearch = (values) => {
    setQuery({ ...query, ...values, pageNum: 1 })
  }

  const handleAdd = () => {
    setEditingRole(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingRole(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await roleApi.delete(id)
      message.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingRole) {
        await roleApi.update(editingRole.id, values)
        message.success('更新成功')
      } else {
        await roleApi.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error) {
      console.error('提交失败:', error)
    }
  }

  const handleAssignPerm = async (record) => {
    setEditingRole(record)
    try {
      const res = await roleApi.getRolePermissionIds(record.id)
      setSelectedPermIds(res.data || [])
      setPermModalVisible(true)
    } catch (error) {
      console.error('获取角色权限失败:', error)
    }
  }

  const handlePermSubmit = async () => {
    try {
      await roleApi.assignPermissions(editingRole.id, selectedPermIds)
      message.success('权限分配成功')
      setPermModalVisible(false)
      fetchData()
    } catch (error) {
      console.error('权限分配失败:', error)
    }
  }

  const convertToTreeData = (list) => {
    return list.map(item => ({
      key: item.id,
      title: item.permissionName,
      children: item.children ? convertToTreeData(item.children) : []
    }))
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    { title: '角色编码', dataIndex: 'roleCode' },
    { title: '角色名称', dataIndex: 'roleName' },
    { title: '描述', dataIndex: 'description' },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? '启用' : '禁用'}
        </Tag>
      )
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      width: 160,
      render: (text) => <span style={{ whiteSpace: 'nowrap' }}>{dayjs(text).format('YYYY-MM-DD HH:mm')}</span>
    },
    {
      title: '操作',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)} disabled={record.roleCode === 'SUPER_ADMIN'}>编辑</Button>
          <Button type="link" icon={<SafetyOutlined />} onClick={() => handleAssignPerm(record)}>分配权限</Button>
          <Popconfirm
            title="确定删除该角色吗？"
            onConfirm={() => handleDelete(record.id)}
            disabled={record.roleCode === 'SUPER_ADMIN'}
          >
            <Button type="link" danger icon={<DeleteOutlined />} disabled={record.roleCode === 'SUPER_ADMIN'}>删除</Button>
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
          <Form.Item name="roleCode">
            <Input placeholder="角色编码" prefix={<SearchOutlined />} allowClear />
          </Form.Item>
          <Form.Item name="roleName">
            <Input placeholder="角色名称" allowClear />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">搜索</Button>
          </Form.Item>
          <Form.Item>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增角色</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card className="table-card">
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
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
        title={editingRole ? '编辑角色' : '新增角色'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="roleCode"
            label="角色编码"
            rules={[
              { required: true, message: '请输入角色编码' },
              { max: 50, message: '角色编码最多50个字符' },
              { pattern: /^[A-Z][A-Z0-9_]*$/, message: '角色编码只能包含大写字母、数字和下划线，且以大写字母开头' }
            ]}
          >
            <Input disabled={!!editingRole} placeholder="如 EDITOR、AUDITOR" />
          </Form.Item>
          <Form.Item
            name="roleName"
            label="角色名称"
            rules={[
              { required: true, message: '请输入角色名称' },
              { max: 50, message: '角色名称最多50个字符' }
            ]}
          >
            <Input placeholder="请输入角色名称" />
          </Form.Item>
          <Form.Item name="description" label="描述" rules={[{ max: 255, message: '描述最多255个字符' }]}>
            <Input.TextArea rows={3} placeholder="请输入角色描述" showCount maxLength={255} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="分配权限"
        open={permModalVisible}
        onOk={handlePermSubmit}
        onCancel={() => setPermModalVisible(false)}
        width={500}
      >
        <Tree
          checkable
          defaultExpandAll
          checkedKeys={selectedPermIds}
          onCheck={(keys) => setSelectedPermIds(keys)}
          treeData={convertToTreeData(permissions)}
        />
      </Modal>
    </motion.div>
  )
}

export default RoleManage
