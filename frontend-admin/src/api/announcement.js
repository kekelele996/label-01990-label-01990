import request from './request'

export const announcementApi = {
  getPage: (params) => request.get('/announcements', { params }),
  getById: (id) => request.get(`/announcements/${id}`),
  create: (data) => request.post('/announcements', data),
  update: (id, data) => request.put(`/announcements/${id}`, data),
  delete: (id) => request.delete(`/announcements/${id}`),
  publish: (id) => request.put(`/announcements/${id}/publish`),
  unpublish: (id) => request.put(`/announcements/${id}/unpublish`),
  toggleTop: (id) => request.put(`/announcements/${id}/top`)
}
