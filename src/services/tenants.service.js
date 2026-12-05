import apiClient from './apiClient';

// ─────────────────────────────────────────────
// TENANTS (Clients) — Super Admin APIs
// Base: /super-admin/tenants
// ─────────────────────────────────────────────

const tenantsService = {

  // GET /super-admin/tenants — Sab tenants laao
  getAll: () =>
    apiClient.get('/super-admin/tenants').then(r => r.data.data),

  // GET /super-admin/tenants/:id — Ek tenant ki detail
  getOne: (id) =>
    apiClient.get(`/super-admin/tenants/${id}`).then(r => r.data.data),

  // GET /super-admin/tenants/:id/full-profile — Full Dynamic Client Profile with Stats & Areas
  getFullProfile: (id) =>
    apiClient.get(`/super-admin/tenants/${id}/full-profile`).then(r => r.data.data),

  // GET /areas/tree?tenantId=:id — Client's real geographic area hierarchy
  getTenantAreaTree: (tenantId) =>
    apiClient.get(`/areas/tree?tenantId=${tenantId}`).then(r => r.data.data),

  // GET /registration-form/public?tenantId=:id — Dynamic Registration Form Schema
  getTenantRegistrationForm: (tenantId) =>
    apiClient.get(`/registration-form/public?tenantId=${tenantId}`).then(r => r.data.data),

  // POST /super-admin/tenants — Naya tenant banao
  // body: { slug, name, customDomain?, branding?, settings? }
  create: (body) =>
    apiClient.post('/super-admin/tenants', body).then(r => r.data.data),

  // PATCH /super-admin/tenants/:id — Tenant info update karo
  // body: { name?, customDomain?, status?, branding?, settings? }
  update: (id, body) =>
    apiClient.patch(`/super-admin/tenants/${id}`, body).then(r => r.data.data),

  // PATCH /super-admin/tenants/:id/branding — Branding update karo
  // body: { logoUrl?, primaryColor?, leaderName?, tagline?, ... }
  updateBranding: (id, branding) =>
    apiClient.patch(`/super-admin/tenants/${id}/branding`, branding).then(r => r.data.data),

  // POST /uploads/branding — Upload logo/image
  uploadLogo: (file) => {
    const fd = new FormData();
    fd.append('files', file);
    return apiClient
      .post('/uploads/branding', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(r => r.data?.data?.urls?.[0] || r.data?.urls?.[0] || r.data?.[0]);
  },

  // POST /uploads/:module — Generic asset upload (leader photo, favicon, banners, etc.)
  uploadAsset: (moduleName, file) => {
    const fd = new FormData();
    fd.append('files', file);
    return apiClient
      .post(`/uploads/${moduleName}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(r => r.data?.data?.urls?.[0] || r.data?.urls?.[0] || r.data?.[0]);
  },

  // GET /super-admin/tenants/:id/features — Tenant ki features dekho
  getFeatures: (id) =>
    apiClient.get(`/super-admin/tenants/${id}/features`).then(r => r.data.data),

  // PATCH /super-admin/tenants/:id/features/:featureKey — Feature on/off karo
  // featureKey: 'complaints' | 'events' | 'polls' | 'gallery' | etc.
  // body: { isEnabled: true/false }
  toggleFeature: (id, featureKey, isEnabled) =>
    apiClient.patch(`/super-admin/tenants/${id}/features/${featureKey}`, { isEnabled }).then(r => r.data.data),

  // GET /super-admin/tenants/:id/admin-users — Tenant ke admin users ki list
  getAdminUsers: (id) =>
    apiClient.get(`/super-admin/tenants/${id}/admin-users`).then(r => r.data.data ?? r.data),

  // PATCH /super-admin/tenants/:id/admin-users/:adminUserId/reset-password
  resetAdminPassword: (tenantId, adminUserId, newPassword) =>
    apiClient.patch(`/super-admin/tenants/${tenantId}/admin-users/${adminUserId}/reset-password`, { newPassword }).then(r => r.data),

  // POST /super-admin/tenants/:id/admin-users — Tenant ka admin user banao
  // body: { name, email, password, role }
  createAdminUser: (id, body) =>
    apiClient.post(`/super-admin/tenants/${id}/admin-users`, body).then(r => r.data.data),

  // DELETE /super-admin/tenants/:id/admin-users/:adminUserId — Tenant ka admin user delete karo
  deleteAdminUser: (tenantId, adminUserId) =>
    apiClient.delete(`/super-admin/tenants/${tenantId}/admin-users/${adminUserId}`).then(r => r.data),

  // PATCH /super-admin/tenants/:id/suspend — Tenant suspend karo
  suspend: (id) =>
    apiClient.patch(`/super-admin/tenants/${id}/suspend`).then(r => r.data.data),

  // PATCH /super-admin/tenants/:id/activate — Tenant activate karo
  activate: (id) =>
    apiClient.patch(`/super-admin/tenants/${id}/activate`).then(r => r.data.data),

  // POST /super-admin/tenants/:id/impersonate — Tenant ke roop mein login karo
  // body: { reason?, durationHours? }
  impersonate: (id, body = {}) =>
    apiClient.post(`/super-admin/tenants/${id}/impersonate`, body).then(r => r.data.data),

  // POST /super-admin/tenants/:id/impersonate/exit — Session khatam karo
  // body: { notes? }
  exitImpersonation: (id, body = {}) =>
    apiClient.post(`/super-admin/tenants/${id}/impersonate/exit`, body).then(r => r.data.data),

  // GET /super-admin/tenants/:id/impersonation-history — History dekho
  getImpersonationHistory: (id) =>
    apiClient.get(`/super-admin/tenants/${id}/impersonation-history`).then(r => r.data.data),

  // GET /super-admin/tenants/:id/onboarding-status — 7-Step checklist & progress
  getOnboardingStatus: (id) =>
    apiClient.get(`/super-admin/tenants/${id}/onboarding-status`).then(r => r.data.data),

  // PATCH /super-admin/tenants/:id/publish — Platform launch/publish karo
  publish: (id) =>
    apiClient.patch(`/super-admin/tenants/${id}/publish`).then(r => r.data.data),

  // POST /super-admin/tenants/onboard-full — Full 1-step onboarding
  onboardFull: (body) =>
    apiClient.post('/super-admin/tenants/onboard-full', body).then(r => r.data.data),

  // PATCH /super-admin/tenants/:id/social-integration — Per-tenant Meta Graph API credentials
  updateSocialIntegration: (id, body) =>
    apiClient.patch(`/super-admin/tenants/${id}/social-integration`, body).then(r => r.data.data),

  // GET /super-admin/tenants/:id/social-status — Per-tenant Meta sync health
  getSocialStatus: (id) =>
    apiClient.get(`/super-admin/tenants/${id}/social-status`).then(r => r.data.data),

  // POST /super-admin/tenants/:id/social-sync — Trigger manual Meta sync for tenant
  triggerSocialSync: (id) =>
    apiClient.post(`/super-admin/tenants/${id}/social-sync`).then(r => r.data.data),

  // ── Tenant-scoped Website CMS APIs (Banners, About Leader, Assets) ─────────
  uploadTenantAsset: (slug, moduleName, file) => {
    const fd = new FormData();
    fd.append('files', file);
    return apiClient
      .post(`/uploads/${moduleName}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data', 'x-tenant-slug': slug },
      })
      .then(r => r.data?.data?.urls?.[0] || r.data?.urls?.[0] || r.data?.[0]);
  },

  getTenantBanners: (slug) =>
    apiClient
      .get('/banners/all', { headers: { 'x-tenant-slug': slug } })
      .then(r => r.data?.data ?? r.data ?? []),

  createTenantBanner: (slug, formData) =>
    apiClient
      .post('/banners', formData, {
        headers: { 'Content-Type': 'multipart/form-data', 'x-tenant-slug': slug },
      })
      .then(r => r.data?.data ?? r.data),

  updateTenantBanner: (slug, bannerId, body) =>
    apiClient
      .patch(`/banners/${bannerId}`, body, {
        headers: { 'x-tenant-slug': slug },
      })
      .then(r => r.data?.data ?? r.data),

  deleteTenantBanner: (slug, bannerId) =>
    apiClient
      .delete(`/banners/${bannerId}`, {
        headers: { 'x-tenant-slug': slug },
      })
      .then(r => r.data?.data ?? r.data),

  getTenantAbout: (slug) =>
    apiClient
      .get('/about-leader', { headers: { 'x-tenant-slug': slug } })
      .then(r => r.data?.data ?? r.data ?? {}),

  updateTenantAbout: (slug, body) =>
    apiClient
      .put('/about-leader', body, {
        headers: { 'x-tenant-slug': slug },
      })
      .then(r => r.data?.data ?? r.data),

  // ── Super Admin Unified Website CMS APIs (bypass FeatureGuard) ─────────────
  getWebsiteSnapshot: (id) =>
    apiClient.get(`/super-admin/tenants/${id}/website`).then(r => r.data?.data ?? r.data),

  updateWebsiteConfig: (id, body) =>
    apiClient
      .put(`/super-admin/tenants/${id}/website/config`, body)
      .then(r => r.data?.data ?? r.data),

  seedWebsiteDefaults: (id) =>
    apiClient
      .post(`/super-admin/tenants/${id}/website/seed-defaults`)
      .then(r => r.data?.data ?? r.data),

  uploadWebsiteAsset: (id, file) => {
    const fd = new FormData();
    fd.append('files', file);
    return apiClient
      .post(`/super-admin/tenants/${id}/website/upload`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(r => r.data?.data?.urls?.[0] || r.data?.urls?.[0] || r.data?.[0]);
  },

  getWebsiteBanners: (id) =>
    apiClient
      .get(`/super-admin/tenants/${id}/website/banners`)
      .then(r => r.data?.data ?? r.data ?? []),

  createWebsiteBanner: (id, formData) =>
    apiClient
      .post(`/super-admin/tenants/${id}/website/banners`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then(r => r.data?.data ?? r.data),

  updateWebsiteBanner: (id, bannerId, body) =>
    apiClient
      .patch(`/super-admin/tenants/${id}/website/banners/${bannerId}`, body)
      .then(r => r.data?.data ?? r.data),

  deleteWebsiteBanner: (id, bannerId) =>
    apiClient
      .delete(`/super-admin/tenants/${id}/website/banners/${bannerId}`)
      .then(r => r.data?.data ?? r.data),

  upsertWebsiteAbout: (id, body) =>
    apiClient
      .put(`/super-admin/tenants/${id}/website/about`, body)
      .then(r => r.data?.data ?? r.data),

  getWebsiteGallery: (id) =>
    apiClient
      .get(`/super-admin/tenants/${id}/website/gallery`)
      .then(r => r.data?.data ?? r.data ?? []),

  createWebsiteGallery: (id, formDataOrBody) =>
    apiClient
      .post(`/super-admin/tenants/${id}/website/gallery`, formDataOrBody, {
        headers:
          formDataOrBody instanceof FormData
            ? { 'Content-Type': 'multipart/form-data' }
            : undefined,
      })
      .then(r => r.data?.data ?? r.data),

  updateWebsiteGallery: (id, itemId, body) =>
    apiClient
      .patch(`/super-admin/tenants/${id}/website/gallery/${itemId}`, body)
      .then(r => r.data?.data ?? r.data),

  deleteWebsiteGallery: (id, itemId) =>
    apiClient
      .delete(`/super-admin/tenants/${id}/website/gallery/${itemId}`)
      .then(r => r.data?.data ?? r.data),

  getWebsiteWorks: (id) =>
    apiClient
      .get(`/super-admin/tenants/${id}/website/works`)
      .then(r => r.data?.data ?? r.data ?? []),

  createWebsiteWork: (id, formDataOrBody) =>
    apiClient
      .post(`/super-admin/tenants/${id}/website/works`, formDataOrBody, {
        headers:
          formDataOrBody instanceof FormData
            ? { 'Content-Type': 'multipart/form-data' }
            : undefined,
      })
      .then(r => r.data?.data ?? r.data),

  updateWebsiteWork: (id, workId, body) =>
    apiClient
      .patch(`/super-admin/tenants/${id}/website/works/${workId}`, body)
      .then(r => r.data?.data ?? r.data),

  deleteWebsiteWork: (id, workId) =>
    apiClient
      .delete(`/super-admin/tenants/${id}/website/works/${workId}`)
      .then(r => r.data?.data ?? r.data),
};

export default tenantsService;
