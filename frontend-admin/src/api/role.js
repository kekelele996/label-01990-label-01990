import request from './request'

export const roleApi = {
  getPage: (params) => request.get('/roles', { params }),
  getAll: () => request.get('/roles/all'),
  getById: (id) => request.get(`/roles/${id}`),
  create: (data) => request.post('/roles', data),
  update: (id, data) => request.put(`/roles/${id}`, data),
  delete: (id) => request.delete(`/roles/${id}`),
  assignPermissions: (id, permissionIds) => request.put(`/roles/${id}/permissions`, permissionIds),
  getRolePermissionIds: (id) => request.get(`/roles/${id}/permissions`)
}
