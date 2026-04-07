import { useState, useEffect } from 'react'
import { Table, Card, Button, Space, Input, Select, Tag, Modal, Form, message, Popconfirm, Tooltip } from 'antd'
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, SendOutlined, VerticalAlignTopOutlined, StopOutlined, PushpinOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'
import { announcementApi } from '../api/announcement'
import dayjs from 'dayjs'
import './system/Manage.scss'

const AnnouncementManage = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState({ pageNum: 1, pageSize: 10 })
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [form] = Form.useForm()

  useEffect(() => {
    fetchData()
  }, [query])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await announcementApi.getPage(query)
      setData(res.data.list || [])
      setTotal(res.data.total || 0)
    } catch (error) {
      console.error('获取公告列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (values) => {
    setQuery({ ...query, ...values, pageNum: 1 })
  }

  const handleAdd = () => {
    setEditingItem(null)
    form.resetFields()
    form.setFieldsValue({ type: 1, status: 0 })
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setEditingItem(record)
    form.setFieldsValue(record)
    setModalVisible(true)
  }

  const handleDelete = async (id) => {
    try {
      await announcementApi.delete(id)
      message.success('删除成功')
      fetchData()
    } catch (error) {
      console.error('删除失败:', error)
    }
  }

  const handlePublish = async (id, status) => {
    try {
      if (status === 1) {
        await announcementApi.unpublish(id)
        message.success('下架成功')
      } else {
        await announcementApi.publish(id)
        message.success('发布成功')
      }
      fetchData()
    } catch (error) {
      console.error('操作失败:', error)
    }
  }

  const handleToggleTop = async (id) => {
    try {
      await announcementApi.toggleTop(id)
      message.success('操作成功')
      fetchData()
    } catch (error) {
      console.error('操作失败:', error)
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      if (editingItem) {
        await announcementApi.update(editingItem.id, values)
        message.success('更新成功')
      } else {
        await announcementApi.create(values)
        message.success('创建成功')
      }
      setModalVisible(false)
      fetchData()
    } catch (error) {
      console.error('提交失败:', error)
    }
  }

  const typeOptions = [
    { value: 1, label: '通知', color: 'blue' },
    { value: 2, label: '公告', color: 'green' },
    { value: 3, label: '活动', color: 'orange' }
  ]

  const statusOptions = [
    { value: 0, label: '草稿', color: 'default' },
    { value: 1, label: '已发布', color: 'success' },
    { value: 2, label: '已下架', color: 'error' }
  ]

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70, align: 'center' },
    { 
      title: '标题', 
      dataIndex: 'title',
      width: 280,
      ellipsis: true,
      render: (text, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {record.isTop === 1 && (
            <Tag color="error" style={{ margin: 0, flexShrink: 0 }}>
              <PushpinOutlined /> 置顶
            </Tag>
          )}
          <Tooltip title={text}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {text}
            </span>
          </Tooltip>
        </div>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 90,
      align: 'center',
      render: (type) => {
        const opt = typeOptions.find(o => o.value === type)
        return <Tag color={opt?.color}>{opt?.label}</Tag>
      }
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 90,
      align: 'center',
      render: (status) => {
        const opt = statusOptions.find(o => o.value === status)
        return <Tag color={opt?.color}>{opt?.label}</Tag>
      }
    },
    { 
      title: '创建人', 
      dataIndex: 'creatorName',
      width: 100,
      align: 'center',
      ellipsis: true
    },
    {
      title: '发布时间',
      dataIndex: 'publishTime',
      width: 150,
      align: 'center',
      render: (text) => (
        <span style={{ whiteSpace: 'nowrap', color: text ? 'inherit' : 'rgba(255,255,255,0.3)' }}>
          {text ? dayjs(text).format('YYYY-MM-DD HH:mm') : '-'}
        </span>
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
      width: 180,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="编辑">
            <Button type="link" size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          </Tooltip>
          <Tooltip title={record.status === 1 ? '下架' : '发布'}>
            <Button 
              type="link" 
              size="small"
              icon={record.status === 1 ? <StopOutlined /> : <SendOutlined />}
              onClick={() => handlePublish(record.id, record.status)}
              style={{ color: record.status === 1 ? '#f59e0b' : '#10b981' }}
            />
          </Tooltip>
          <Tooltip title={record.isTop === 1 ? '取消置顶' : '置顶'}>
            <Button 
              type="link" 
              size="small"
              icon={<VerticalAlignTopOutlined />}
              onClick={() => handleToggleTop(record.id)}
              style={{ color: record.isTop === 1 ? '#ef4444' : '#667eea' }}
            />
          </Tooltip>
          <Popconfirm title="确定删除该公告吗？" onConfirm={() => handleDelete(record.id)}>
            <Tooltip title="删除">
              <Button type="link" size="small" danger icon={<DeleteOutlined />} />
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
          <Form.Item name="title">
            <Input placeholder="标题" prefix={<SearchOutlined />} allowClear />
          </Form.Item>
          <Form.Item name="type">
            <Select placeholder="类型" allowClear style={{ width: 120 }}>
              {typeOptions.map(opt => (
                <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="status">
            <Select placeholder="状态" allowClear style={{ width: 120 }}>
              {statusOptions.map(opt => (
                <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">搜索</Button>
          </Form.Item>
          <Form.Item>
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>新增公告</Button>
          </Form.Item>
        </Form>
      </Card>

      <Card className="table-card">
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1100 }}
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
        title={editingItem ? '编辑公告' : '新增公告'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="title"
            label="标题"
            rules={[
              { required: true, message: '请输入标题' },
              { max: 200, message: '标题最多200个字符' },
              { whitespace: true, message: '标题不能为空白字符' }
            ]}
          >
            <Input placeholder="请输入公告标题" maxLength={200} showCount />
          </Form.Item>
          <Form.Item
            name="content"
            label="内容"
            rules={[
              { required: true, message: '请输入内容' },
              { whitespace: true, message: '内容不能为空白字符' }
            ]}
          >
            <Input.TextArea rows={6} placeholder="请输入公告内容" maxLength={2000} showCount />
          </Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true, message: '请选择类型' }]}>
            <Select placeholder="请选择公告类型">
              {typeOptions.map(opt => (
                <Select.Option key={opt.value} value={opt.value}>{opt.label}</Select.Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </motion.div>
  )
}

export default AnnouncementManage
