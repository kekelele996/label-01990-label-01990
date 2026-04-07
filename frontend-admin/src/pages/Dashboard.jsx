import { useState, useEffect, useCallback, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Row, Col, Card, List, Tag, Empty } from 'antd'
import { motion, AnimatePresence } from 'framer-motion'
import Particles from 'react-tsparticles'
import { loadSlim } from 'tsparticles-slim'
import {
  UserOutlined,
  TeamOutlined,
  NotificationOutlined,
  LoginOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  RightOutlined,
  ClockCircleOutlined,
  ThunderboltOutlined,
  FireOutlined,
  RocketOutlined
} from '@ant-design/icons'
import { dashboardApi } from '../api/dashboard'
import dayjs from 'dayjs'
import './Dashboard.scss'

const StatCard = ({ title, value, icon, color, growth, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.9 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.5, delay, type: 'spring', stiffness: 100 }}
    whileHover={{ y: -8, transition: { duration: 0.3 } }}
    className="stat-card-wrapper"
  >
    <Card className="stat-card glass-card" hoverable>
      <div className="card-glow" style={{ background: color }}></div>
      <div className="stat-content">
        <motion.div 
          className="stat-icon" 
          style={{ background: color }}
          whileHover={{ rotate: 15, scale: 1.1 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {icon}
          <div className="icon-ring"></div>
        </motion.div>
        <div className="stat-info">
          <span className="stat-title">{title}</span>
          <div className="stat-value-row">
            <motion.span 
              className="stat-value"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: delay + 0.2, type: 'spring' }}
            >
              {value}
            </motion.span>
            {growth !== undefined && growth !== null && (
              <motion.span 
                className={`stat-growth ${growth >= 0 ? 'up' : 'down'}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: delay + 0.3 }}
              >
                {growth >= 0 ? <ArrowUpOutlined /> : <ArrowDownOutlined />}
                {Math.abs(growth)}%
              </motion.span>
            )}
          </div>
        </div>
      </div>
    </Card>
  </motion.div>
)

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({})
  const [announcements, setAnnouncements] = useState([])
  const navigate = useNavigate()
  const { userInfo } = useSelector((state) => state.auth)

  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine)
  }, [])

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [statsRes, announcementsRes] = await Promise.all([
        dashboardApi.getStats(),
        dashboardApi.getAnnouncements()
      ])
      setStats(statsRes.data || {})
      setAnnouncements(announcementsRes.data || [])
    } catch (error) {
      console.error('获取数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const getTypeTag = (type) => {
    const types = {
      1: { color: 'processing', text: '通知', icon: <NotificationOutlined /> },
      2: { color: 'success', text: '公告', icon: <FireOutlined /> },
      3: { color: 'warning', text: '活动', icon: <RocketOutlined /> }
    }
    const t = types[type] || types[1]
    return <Tag color={t.color} icon={t.icon}>{t.text}</Tag>
  }

  const statCards = [
    { title: '用户总数', value: stats.userCount || 0, icon: <UserOutlined />, color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', growth: stats.userGrowthRate },
    { title: '角色数量', value: stats.roleCount || 0, icon: <TeamOutlined />, color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', growth: null },
    { title: '公告数量', value: stats.announcementCount || 0, icon: <NotificationOutlined />, color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', growth: stats.announcementGrowthRate },
    { title: '今日登录', value: stats.todayLoginCount || 0, icon: <LoginOutlined />, color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', growth: null }
  ]

  const allQuickActions = [
    { title: '用户管理', icon: <UserOutlined />, color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', path: '/system/user' },
    { title: '角色管理', icon: <TeamOutlined />, color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', path: '/system/role' },
    { title: '发布公告', icon: <NotificationOutlined />, color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', path: '/announcement' }
  ]

  // 根据用户菜单权限过滤快捷操作
  const quickActions = useMemo(() => {
    const menus = userInfo?.menus || []
    const collectPaths = (items) => {
      let paths = []
      for (const item of items) {
        if (item.path) paths.push(item.path)
        if (item.children) paths = paths.concat(collectPaths(item.children))
      }
      return paths
    }
    const allowedPaths = collectPaths(menus)
    return allQuickActions.filter(action => allowedPaths.includes(action.path))
  }, [userInfo?.menus])

  const particlesOptions = {
    particles: {
      number: { value: 30, density: { enable: true, value_area: 1000 } },
      color: { value: ['#667eea', '#764ba2', '#4facfe'] },
      shape: { type: 'circle' },
      opacity: { value: 0.3, random: true },
      size: { value: 2, random: true },
      move: { enable: true, speed: 0.5, direction: 'none', random: true, outModes: 'out' }
    }
  }

  if (loading) {
    return (
      <div className="loading-container">
        <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
          <ThunderboltOutlined style={{ fontSize: 48, color: '#667eea' }} />
        </motion.div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>加载中...</motion.p>
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      <Particles className="dashboard-particles" init={particlesInit} options={particlesOptions} />
      
      <motion.div className="welcome-section glass-card" initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, type: 'spring' }}>
        <div className="welcome-bg">
          <div className="orb orb-1"></div>
          <div className="orb orb-2"></div>
        </div>
        <div className="welcome-content">
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            欢迎回来 <span className="wave">👋</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
            这是您的管理控制台，查看系统运行状态
          </motion.p>
        </div>
        <motion.div className="welcome-date" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} whileHover={{ scale: 1.05 }}>
          <ClockCircleOutlined />
          <span>{dayjs().format('YYYY年MM月DD日 dddd')}</span>
        </motion.div>
      </motion.div>

      <div className="stats-section">
        <Row gutter={[20, 20]}>
          {statCards.map((card, index) => (
            <Col xs={24} sm={12} lg={6} key={card.title}>
              <StatCard {...card} delay={index * 0.1} />
            </Col>
          ))}
        </Row>
      </div>

      <Row gutter={[20, 20]} className="content-section">
        <Col xs={24} lg={16}>
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.5 }}>
            <Card 
              title={<span className="card-title"><NotificationOutlined className="title-icon" /> 最新公告</span>}
              className="announcement-card glass-card"
              extra={<motion.a onClick={() => navigate('/announcement')} whileHover={{ x: 5 }}>查看全部 <RightOutlined /></motion.a>}
            >
              <AnimatePresence>
                {announcements.length > 0 ? (
                  <List
                    dataSource={announcements}
                    renderItem={(item, index) => (
                      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6 + index * 0.1 }} whileHover={{ x: 5 }}>
                        <List.Item className="announcement-item">
                          <div className="announcement-content">
                            <div className="announcement-header">
                              {getTypeTag(item.type)}
                              <span className="announcement-title">{item.title}</span>
                              {item.isTop === 1 && <Tag color="red" className="top-tag"><FireOutlined /> 置顶</Tag>}
                            </div>
                            <div className="announcement-time">
                              <ClockCircleOutlined />
                              <span>{dayjs(item.publishTime).format('YYYY-MM-DD HH:mm')}</span>
                            </div>
                          </div>
                        </List.Item>
                      </motion.div>
                    )}
                  />
                ) : (
                  <Empty description="暂无公告" image={Empty.PRESENTED_IMAGE_SIMPLE} />
                )}
              </AnimatePresence>
            </Card>
          </motion.div>
        </Col>
        <Col xs={24} lg={8}>
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.6 }}>
            <Card title={<span className="card-title"><ThunderboltOutlined className="title-icon" /> 快捷操作</span>} className="quick-actions-card glass-card">
              <div className="quick-actions">
                {quickActions.map((action, index) => (
                  <motion.div
                    key={action.title}
                    className="action-item"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate(action.path)}
                  >
                    <div className="action-icon" style={{ background: action.color }}>
                      {action.icon}
                      <div className="icon-pulse"></div>
                    </div>
                    <span className="action-title">{action.title}</span>
                    <RightOutlined className="action-arrow" />
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard
