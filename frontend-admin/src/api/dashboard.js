import request from './request'

export const dashboardApi = {
  getStats: () => request.get('/dashboard/stats'),
  getTrends: (days = 7) => request.get('/dashboard/trends', { params: { days } }),
  getAnnouncements: () => request.get('/dashboard/announcements')
}
