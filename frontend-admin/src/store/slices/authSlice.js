import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { authApi } from '../../api/auth'

export const logoutAsync = createAsyncThunk('auth/logout', async () => {
  await authApi.logout()
})

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const response = await authApi.login(credentials)
    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || '登录失败')
  }
})

export const register = createAsyncThunk('auth/register', async (data, { rejectWithValue }) => {
  try {
    const response = await authApi.register(data)
    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || '注册失败')
  }
})

export const getUserInfo = createAsyncThunk('auth/getUserInfo', async (_, { rejectWithValue }) => {
  try {
    const response = await authApi.getUserInfo()
    return response.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || '获取用户信息失败')
  }
})

const initialState = {
  token: null,
  refreshToken: null,
  userInfo: null,
  loading: false,
  error: null
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.token = null
      state.refreshToken = null
      state.userInfo = null
      state.error = null
    },
    clearError: (state) => {
      state.error = null
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false
        state.token = action.payload.token
        state.refreshToken = action.payload.refreshToken
        state.userInfo = action.payload.userInfo
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Get User Info
      .addCase(getUserInfo.fulfilled, (state, action) => {
        state.userInfo = action.payload
      })
  }
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer
