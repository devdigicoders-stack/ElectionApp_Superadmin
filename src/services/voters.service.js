import apiClient from './apiClient';

const votersService = {
  getTenants: () =>
    apiClient.get('/super-admin/tenants', { params: { limit: 200 } }).then((r) => r.data?.data || r.data),

  listForTenant: (tenantId, params = {}) =>
    apiClient.get(`/super-admin/voters/tenant/${tenantId}`, { params }).then((r) => r.data?.data || r.data),

  uploadForTenant: (tenantId, payload) =>
    apiClient.post(`/super-admin/voters/upload/${tenantId}`, payload).then((r) => r.data?.data || r.data),

  deleteConstituency: (tenantId, constituency) =>
    apiClient
      .delete(`/super-admin/voters/tenant/${tenantId}/constituency`, { params: { constituency } })
      .then((r) => r.data?.data || r.data),
};

export default votersService;
