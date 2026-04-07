import { useState, useEffect } from 'react'
import { Table, Card, Form, Input, Select, Button, Tag } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { motion } from 'framer-motion'
import { logApi } from '../../api/log'
import dayjs from 'dayjs'
import '../system/Manage.scss'

const OperationLog = () => {
  const [loading, setLoading] = useState(false)
  const [data, setData] = useState([])
  const [total, setTotal] = useState(0)
  const [query, setQuery] = useState({ pageNum: 1, pageSize: 10 })

  useEffect(() => {
    fetchData()
  }, [query])

  const fetchData = async () => {
    try {
      setLoading(true)
      const res = await logApi.getOperationLogs(query)
      setData(res.data.list || [])
      setTotal(res.data.total || 0)
    } catch (error) {
      console.error('获取日志列表失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (values) => {
    setQuery({ ...query, ...values, pageNum: 1 })
  }

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    { title: '用户名', dataIndex: 'username' },
    { title: '操作', dataIndex: 'operation' },
    { 
      title: '请求方法', 
      dataIndex: 'method',
      ellipsis: true,
      width: 200
    },
    { title: 'IP地址', dataIndex: 'ip' },
    { 
      title: '耗时(ms)', 
      dataIndex: 'duration',
      render: (duration) => (
        <Tag color={duration > 1000 ? 'red' : duration > 500 ? 'orange' : 'green'}>
          {duration}ms
        </Tag>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status) => (
        <Tag color={status === 1 ? 'green' : 'red'}>
          {status === 1 ? '成功' : '失败'}
        </Tag>
      )
    },
    {
      title: '操作时间',
      dataIndex: 'createdAt',
      width: 180,
      render: (text) => <span style={{ whiteSpace: 'nowrap' }}>{dayjs(text).format('YYYY-MM-DD HH:mm:ss')}</span>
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
          <Form.Item name="operation">
            <Input placeholder="操作" allowClear />
          </Form.Item>
          <Form.Item name="status">
            <Select placeholder="状态" allowClear style={{ width: 120 }}>
              <Select.Option value={1}>成功</Select.Option>
              <Select.Option value={0}>失败</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit">搜索</Button>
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
    </motion.div>
  )
}

export default OperationLog
