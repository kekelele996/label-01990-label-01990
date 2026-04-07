import request from './request'

export const permissionApi = {
  getTree: () => request.get('/permissions/tree'),
  getById: (id) => request.get(`/permissions/${id}`),
  create: (data) => request.post('/permissions', data),
  update: (id, data) => request.put(`/permissions/${id}`, data),
  delete: (id) => request.delete(`/permissions/${id}`)
}
