import { useEffect, useCallback } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Form, Input, Button, message } from 'antd'
import { UserOutlined, LockOutlined, ThunderboltOutlined } from '@ant-design/icons'
import { motion, AnimatePresence } from 'framer-motion'
import Particles from 'react-tsparticles'
import { loadSlim } from 'tsparticles-slim'
import { login, clearError } from '../store/slices/authSlice'
import './Login.scss'

const Login = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { loading, error, token } = useSelector((state) => state.auth)

  const particlesInit = useCallback(async (engine) => {
    await loadSlim(engine)
  }, [])

  useEffect(() => {
    if (token) {
      navigate('/dashboard')
    }
  }, [token, navigate])

  useEffect(() => {
    if (error) {
      message.error(error)
      dispatch(clearError())
    }
  }, [error, dispatch])

  const onFinish = async (values) => {
    const result = await dispatch(login(values))
    if (login.fulfilled.match(result)) {
      message.success('登录成功')
      navigate('/dashboard')
    }
  }

  const particlesOptions = {
    particles: {
      number: { value: 80, density: { enable: true, value_area: 800 } },
      color: { value: ['#667eea', '#764ba2', '#f093fb', '#4facfe'] },
      shape: { type: 'circle' },
      opacity: { value: 0.6, random: true, animation: { enable: true, speed: 1, minimumValue: 0.1 } },
      size: { value: 3, random: true, animation: { enable: true, speed: 2, minimumValue: 0.5 } },
      links: { enable: true, distance: 150, color: '#667eea', opacity: 0.3, width: 1 },
      move: { enable: true, speed: 1.5, direction: 'none', random: true, straight: false, outModes: 'out' }
    },
    interactivity: {
      events: {
        onHover: { enable: true, mode: 'grab' },
        onClick: { enable: true, mode: 'push' }
      },
      modes: {
        grab: { distance: 140, links: { opacity: 0.8 } },
        push: { quantity: 4 }
      }
    }
  }

  return (
    <div className="login-page">
      <Particles className="particles-bg" init={particlesInit} options={particlesOptions} />
      
      <div className="login-bg">
        <div className="aurora aurora-1"></div>
        <div className="aurora aurora-2"></div>
        <div className="aurora aurora-3"></div>
        <div className="grid-overlay"></div>
      </div>

      <AnimatePresence>
        <motion.div
          className="login-container"
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="glow-effect"></div>
          
          <motion.div
            className="login-header"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            <motion.div 
              className="logo-icon"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            >
              <ThunderboltOutlined />
            </motion.div>
            <h1 className="title">
              <span className="gradient-text">Admin</span>
              <span className="text-light">System</span>
            </h1>
            <p className="subtitle">智能后台管理系统</p>
            <div className="title-decoration">
              <span></span><span></span><span></span>
            </div>
          </motion.div>

          <Form name="login" onFinish={onFinish} autoComplete="off" size="large">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
            >
              <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
                <Input prefix={<UserOutlined />} placeholder="用户名" className="login-input" />
              </Form.Item>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
                <Input.Password prefix={<LockOutlined />} placeholder="密码" className="login-input" />
              </Form.Item>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} className="login-btn" block>
                  <span className="btn-text">立即登录</span>
                  <span className="btn-shine"></span>
                </Button>
              </Form.Item>
            </motion.div>
          </Form>

          <motion.div 
            className="login-footer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            <span>还没有账号？</span>
            <Link to="/register">立即注册</Link>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export default Login
