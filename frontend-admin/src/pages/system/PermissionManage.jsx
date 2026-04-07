import { useState, useEffect } from 'react'
import { Table, Card, Button, Space, Tag, Modal, Form, Input, Select, InputNumber, message, Popconfirm } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'
import { permissionApi } from '../../api/permission'
import './Manage.scss'

const PermissionManage = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingPerm, setEditingPerm] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await permissionApi.getTree()
      setData(res.data || [])
    } catch (error) {
      console.error('获取权限列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = (parentId = 0) => {
    setEditingPerm(null)
    form.resetFields()
    form.setFieldsValue({ parentId, status: 1, sortOrder: 0 })
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingPerm(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await permissionApi.delete(id)
      message.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingPerm) {
        await permissionApi.update(editingPerm.id, values)
        message.success('更新成功')
      } else {
        await permissionApi.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error) {
      console.error('提交失败:', error)
    }
  }

  const flattenPermissions = (list, result = []) => {
    list.forEach(item => {
      result.push({ id: item.id, name: item.permissionName })
      if (item.children?.length) {
        flattenPermissions(item.children, result)
      }
    })
    return result
  }

  const columns = [
    { title: '权限名称', dataIndex: 'permissionName' },
    { title: '权限编码', dataIndex: 'permissionCode' },
    {
      title: '类型',
      dataIndex: 'permissionType',
      render: (type) => (
        <Tag color={type === 'menu' ? 'blue' : 'green'}>
          {type === 'menu' ? '菜单' : '按钮'}
        </Tag>
      )
    },
    { title: '路径', dataIndex: 'path' },
    { title: '图标', dataIndex: 'icon' },
    { title: '排序', dataIndex: 'sortOrder' },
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
      title: '操作',
      width: 250,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<PlusOutlined />} onClick={() => handleAdd(record.id)}>添加子级</Button>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除该权限吗？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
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
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd(0)}>新增权限</Button>
      </Card>

      <Card className="table-card">
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={false}
          defaultExpandAllRows
        />
      </Card>

      <Modal
        title={editingPerm ? '编辑权限' : '新增权限'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="parentId" label="父级权限">
            <Select>
              <Select.Option value={0}>顶级权限</Select.Option>
              {flattenPermissions(data).map(p => (
                <Select.Option key={p.id} value={p.id}>{p.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="permissionCode"
            label="权限编码"
            rules={[
              { required: true, message: '请输入权限编码' },
              { max: 100, message: '权限编码最多100个字符' },
              { pattern: /^[a-z][a-z0-9:_]*$/, message: '权限编码只能包含小写字母、数字、冒号和下划线' }
            ]}
          >
            <Input placeholder="如 system:user:add" />
          </Form.Item>
          <Form.Item
            name="permissionName"
            label="权限名称"
            rules={[
              { required: true, message: '请输入权限名称' },
              { max: 50, message: '权限名称最多50个字符' }
            ]}
          >
            <Input placeholder="请输入权限名称" />
          </Form.Item>
          <Form.Item
            name="permissionType"
            label="权限类型"
            rules={[{ required: true, message: '请选择权限类型' }]}
          >
            <Select>
              <Select.Option value="menu">菜单</Select.Option>
              <Select.Option value="button">按钮</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item name="path" label="路由路径">
            <Input />
          </Form.Item>
          <Form.Item name="icon" label="图标">
            <Input />
          </Form.Item>
          <Form.Item name="sortOrder" label="排序">
            <InputNumber min={0} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select>
              <Select.Option value={1}>启用</Select.Option>
              <Select.Option value={0}>禁用</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </motion.div>
  )
}

export default PermissionManage
