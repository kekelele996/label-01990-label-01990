import { useState, useMemo } from 'react'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { Layout, Menu, Avatar, Dropdown, Space, theme } from 'antd'
import { motion, AnimatePresence } from 'framer-motion'
import {
  DashboardOutlined,
  UserOutlined,
  TeamOutlined,
  SafetyOutlined,
  SettingOutlined,
  NotificationOutlined,
  FileTextOutlined,
  HistoryOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import { logout, logoutAsync } from '../store/slices/authSlice'
import './MainLayout.scss'

const { Header, Sider, Content } = Layout

// 图标映射
const iconMap = {
  DashboardOutlined: <DashboardOutlined />,
  UserOutlined: <UserOutlined />,
  TeamOutlined: <TeamOutlined />,
  SafetyOutlined: <SafetyOutlined />,
  SettingOutlined: <SettingOutlined />,
  NotificationOutlined: <NotificationOutlined />,
  FileTextOutlined: <FileTextOutlined />,
  HistoryOutlined: <HistoryOutlined />
}

// 将后端菜单数据转换为 Antd Menu 格式
const transformMenus = (menus) => {
  if (!menus || menus.length === 0) return []
  
  return menus
    .filter(menu => menu.permissionType === 'menu')
    .map(menu => {
      const item = {
        key: menu.path,
        icon: iconMap[menu.icon] || <SettingOutlined />,
        label: menu.permissionName
      }
      
      if (menu.children && menu.children.length > 0) {
        const childMenus = menu.children.filter(child => child.permissionType === 'menu')
        if (childMenus.length > 0) {
          item.children = transformMenus(childMenus)
        }
      }
      
      return item
    })
}

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { userInfo } = useSelector((state) => state.auth)
  const { token: { colorBgContainer } } = theme.useToken()

  // 根据用户权限动态生成菜单
  const menuItems = useMemo(() => {
    return transformMenus(userInfo?.menus || [])
  }, [userInfo?.menus])

  const handleMenuClick = ({ key }) => {
    navigate(key)
  }

  const handleLogout = async () => {
    await dispatch(logoutAsync()).unwrap().catch(() => {})
    dispatch(logout())
    navigate('/login')
  }

  const userMenuItems = [
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true }
  ]

  const handleUserMenuClick = ({ key }) => {
    if (key === 'logout') {
      handleLogout()
    }
  }

  const getSelectedKeys = () => {
    const path = location.pathname
    return [path]
  }

  const getOpenKeys = () => {
    const path = location.pathname
    const parts = path.split('/')
    if (parts.length > 2) {
      return [`/${parts[1]}`]
    }
    return []
  }

  return (
    <Layout className="main-layout">
      <Sider 
        trigger={null} 
        collapsible 
        collapsed={collapsed}
        className="layout-sider"
        width={240}
      >
        <motion.div 
          className="logo"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {collapsed ? (
            <span className="logo-icon">A</span>
          ) : (
            <span className="logo-text">Admin System</span>
          )}
        </motion.div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={getOpenKeys()}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header className="layout-header" style={{ background: colorBgContainer }}>
          <div className="header-left">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="collapse-btn"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            </motion.div>
          </div>
          <div className="header-right">
            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              placement="bottomRight"
            >
              <Space className="user-info">
                <Avatar 
                  src={userInfo?.avatar} 
                  icon={<UserOutlined />}
                  style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
                />
                <span className="username">{userInfo?.nickname || userInfo?.username}</span>
              </Space>
            </Dropdown>
          </div>
        </Header>
        <Content className="layout-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              style={{ height: '100%' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </Content>
      </Layout>
    </Layout>
  )
}

export default MainLayout
