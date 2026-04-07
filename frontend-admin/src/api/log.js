import request from './request'

export const logApi = {
  getOperationLogs: (params) => request.get('/logs/operation', { params })
}
