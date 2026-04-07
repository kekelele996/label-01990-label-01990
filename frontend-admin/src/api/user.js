import request from './request'

export const userApi = {
  getPage: (params) => request.get('/users', { params }),
  getById: (id) => request.get(`/users/${id}`),
  create: (data) => request.post('/users', data),
  update: (id, data) => request.put(`/users/${id}`, data),
  delete: (id) => request.delete(`/users/${id}`),
  updateStatus: (id, status) => request.put(`/users/${id}/status`, null, { params: { status } }),
  assignRoles: (id, roleIds) => request.put(`/users/${id}/roles`, roleIds),
  getUserRoleIds: (id) => request.get(`/users/${id}/roles`)
}
