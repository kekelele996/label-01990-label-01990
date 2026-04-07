import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import MainLayout from './layouts/MainLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import UserManage from './pages/system/UserManage'
import RoleManage from './pages/system/RoleManage'
import PermissionManage from './pages/system/PermissionManage'
import AnnouncementManage from './pages/AnnouncementManage'
import OperationLog from './pages/log/OperationLog'

const PrivateRoute = ({ children }) => {
  const { token } = useSelector((state) => state.auth)
  return token ? children : <Navigate to="/login" replace />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="system/user" element={<UserManage />} />
          <Route path="system/role" element={<RoleManage />} />
          <Route path="system/permission" element={<PermissionManage />} />
          <Route path="announcement" element={<AnnouncementManage />} />
          <Route path="log/operation" element={<OperationLog />} />
        </Route>
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
