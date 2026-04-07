import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'
import { PersistGate } from 'redux-persist/integration/react'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { store, persistor } from './store'
import App from './App'
import './styles/global.scss'

const theme = {
  token: {
    colorPrimary: '#667eea',
    borderRadius: 8,
    colorBgContainer: 'transparent',
    colorBgElevated: 'rgba(30, 30, 60, 0.95)',
    colorBgLayout: 'transparent',
    colorBgSpotlight: 'rgba(255, 255, 255, 0.04)',
    colorBorder: 'rgba(255, 255, 255, 0.1)',
    colorBorderSecondary: 'rgba(255, 255, 255, 0.06)',
    colorText: 'rgba(255, 255, 255, 0.85)',
    colorTextSecondary: 'rgba(255, 255, 255, 0.65)',
    colorTextTertiary: 'rgba(255, 255, 255, 0.45)',
    colorTextQuaternary: 'rgba(255, 255, 255, 0.25)',
    colorFill: 'rgba(255, 255, 255, 0.06)',
    colorFillSecondary: 'rgba(255, 255, 255, 0.04)',
    colorFillTertiary: 'rgba(255, 255, 255, 0.02)',
  },
  components: {
    Table: {
      headerBg: 'rgba(255, 255, 255, 0.04)',
      headerColor: 'rgba(255, 255, 255, 0.6)',
      rowHoverBg: 'rgba(102, 126, 234, 0.06)',
      borderColor: 'rgba(255, 255, 255, 0.06)',
      colorBgContainer: 'transparent',
    },
    Card: {
      colorBgContainer: 'rgba(255, 255, 255, 0.03)',
    },
    Input: {
      colorBgContainer: 'rgba(255, 255, 255, 0.05)',
      colorBorder: 'rgba(255, 255, 255, 0.1)',
    },
    Select: {
      colorBgContainer: 'rgba(255, 255, 255, 0.05)',
      colorBgElevated: 'rgba(30, 30, 60, 0.95)',
    },
    Modal: {
      contentBg: 'rgba(20, 20, 50, 0.95)',
      headerBg: 'transparent',
    },
    List: {
      colorBgContainer: 'transparent',
    },
  },
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ConfigProvider locale={zhCN} theme={theme}>
          <App />
        </ConfigProvider>
      </PersistGate>
    </Provider>
  </React.StrictMode>
)
