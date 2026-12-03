// Every endpoint of the Hamzet Wasl API (https://hamzet-wasl-backend.onrender.com/swagger).
// Paths are relative to /api/v1. Path parameters are always URL-encoded.
import { http } from './client'

const e = v => encodeURIComponent(String(v ?? ''))
const pub = { auth: false }

export const auth = {
  register: body => http.post('/auth/register', body, pub),
  registerComplete: (registrationTicket, code) => http.post('/auth/register/complete', { registrationTicket, code }, pub),
  registerResend: registrationTicket => http.post('/auth/register/resend', { registrationTicket }, pub),
  registerDisabledUser: body => http.post('/auth/register/disabled-user', body, pub),
  registerCompany: body => http.post('/auth/register/company', body, pub),
  registerAssociation: body => http.post('/auth/register/association', body, pub),
  registerVolunteer: body => http.post('/auth/register/volunteer', body, pub),
  onboardingOtpSend: (channel, target) => http.post('/auth/onboarding/otp/send', { channel, target }, pub),
  onboardingOtpVerify: (target, code) => http.post('/auth/onboarding/otp/verify', { target, code }, pub),
  login: body => http.post('/auth/login', body, pub),
  google: body => http.post('/auth/google', body, pub),
  oauthGoogle: body => http.post('/auth/oauth/google', body, pub),
  refresh: refreshToken => http.post('/auth/refresh', { refreshToken }, pub),
  logout: (refreshToken, accessToken) => http.post('/auth/logout', { refreshToken }, { auth: false, retry: false, timeout: 10000, headers: { Authorization: `Bearer ${accessToken}` } }),
  forgotPassword: email => http.post('/auth/forgot-password', { email }, pub),
  resetPassword: ({ email, token, newPassword, confirmPassword }) => http.post('/auth/reset-password', { email, token, newPassword, confirmPassword }, pub),
  changePassword: ({ currentPassword, newPassword, confirmPassword }) => http.post('/auth/change-password', { currentPassword, newPassword, confirmPassword }),
  emailSendCode: () => http.post('/auth/email/send-code'),
  emailVerify: code => http.post('/auth/email/verify', { code }),
  phoneSendCode: phone => http.post('/auth/phone/send-code', { phone }),
  phoneVerify: code => http.post('/auth/phone/verify', { code }),
  session: opts => http.get('/auth/session', opts),
  twoFactorStatus: () => http.get('/auth/2fa'),
  twoFactorSetup: () => http.post('/auth/2fa/setup'),
  twoFactorEnable: code => http.post('/auth/2fa/enable', { code }),
  twoFactorDisable: ({ password, code }) => http.post('/auth/2fa/disable', { password, code }),
  twoFactorRecoveryCodes: ({ password, code }) => http.post('/auth/2fa/recovery-codes', { password, code }),
  twoFactorVerify: (pending2faToken, otpCode) => http.post('/auth/2fa/verify', { pending_2fa_token: pending2faToken, otp_code: otpCode }, pub),
  twoFactorResend: pending2faToken => http.post('/auth/2fa/resend', { pending_2fa_token: pending2faToken }, pub),
}

export const me = {
  get: opts => http.get('/me', opts),
  patchSettings: body => http.patch('/me/settings', body),
  patchSeekerProfile: body => http.patch('/me/seeker-profile', body),
  grantConsent: needTypes => http.post('/me/consent', { purpose: 'store_declared_needs', need_types: needTypes }),
  withdrawConsent: () => http.del('/me/consent'),
  patchAccessibility: body => http.patch('/me/accessibility', body),
}

export const profile = {
  get: opts => http.get('/me/profile', opts),
  update: body => http.put('/me/profile', body),
  uploadAvatar: file => http.upload('PUT', '/me/profile/avatar', { file }),
  setInterests: interestIds => http.put('/me/interests', { interestIds }),
  setSkills: skillIds => http.put('/me/skills', { skillIds }),
  requestDeletion: () => http.post('/me/deletion-request'),
  deleteAccount: password => http.post('/me/delete-account', { password }),
  notifications: (page = 1, pageSize = 20, opts) => http.get('/me/notifications', { ...opts, query: { page, pageSize } }),
  markNotificationRead: id => http.put(`/me/notifications/${e(id)}/read`),
}

export const accessibility = {
  get: () => http.get('/me/accessibility'),
  put: body => http.put('/me/accessibility', body),
  reset: () => http.del('/me/accessibility'),
  patch: body => http.patch('/me/accessibility', body),
  consent: () => http.get('/me/accessibility/consent'),
  grantConsent: policyVersion => http.put('/me/accessibility/consent', { policyVersion }),
  withdrawConsent: () => http.del('/me/accessibility/consent'),
}

export const employment = {
  get: () => http.get('/me/employment-preferences'),
  put: body => http.put('/me/employment-preferences', body),
  remove: () => http.del('/me/employment-preferences'),
}

export const meta = {
  lookups: opts => http.get('/meta/lookups', { ...opts, ...pub }),
  accountTypes: () => http.get('/meta/account-types', pub),
  governorates: () => http.get('/meta/governorates', pub),
  areas: governorateKey => http.get(`/meta/governorates/${e(governorateKey)}/areas`, pub),
  businessFields: () => http.get('/meta/business-fields', pub),
  employeeRanges: () => http.get('/meta/employee-ranges', pub),
  skills: () => http.get('/meta/skills', pub),
  interests: () => http.get('/meta/interests', pub),
  needTypes: () => http.get('/meta/need-types', pub),
  accommodations: () => http.get('/meta/accommodations', pub),
}

export const jobs = {
  // A signed-in disabled user gets score and reasons on each job
  list: (query, opts) => http.get('/jobs', { ...opts, query }),
  get: id => http.get(`/jobs/${e(id)}`),
  create: body => http.post('/jobs', body),
  update: (id, body) => http.put(`/jobs/${e(id)}`, body),
  matches: (page = 1, pageSize = 20) => http.get('/jobs/matches', { query: { page, pageSize } }),
  match: id => http.get(`/jobs/${e(id)}/match`),
  comments: id => http.get(`/jobs/${e(id)}/comments`),
  addComment: (id, body) => http.post(`/jobs/${e(id)}/comments`, { body }),
  deleteComment: commentId => http.del(`/jobs/comments/${e(commentId)}`),
  react: (id, type = 'like') => http.put(`/jobs/${e(id)}/reaction`, { type }),
  unreact: id => http.del(`/jobs/${e(id)}/reaction`),
  repost: (id, comment) => http.put(`/jobs/${e(id)}/repost`, { comment }),
  unrepost: id => http.del(`/jobs/${e(id)}/repost`),
  mine: () => http.get('/jobs/mine'),
  close: id => http.post(`/jobs/${e(id)}/close`),
  apply: (id, applicationText, voluntarilySharedNeeds) => http.post(`/jobs/${e(id)}/apply`, { applicationText, voluntarilySharedNeeds }),
  myApplications: () => http.get('/jobs/applications/mine'),
  applications: id => http.get(`/jobs/${e(id)}/applications`),
  setApplicationStatus: (applicationId, status) => http.put(`/jobs/applications/${e(applicationId)}/status`, { status }),
}

export const feed = {
  apply: (jobId, applicationText, voluntarilySharedNeeds) => http.post(`/jobs/${e(jobId)}/applications`, { application_text: applicationText, voluntarily_shared_needs: voluntarilySharedNeeds || null }),
  myApplications: () => http.get('/applications/me'),
  toggleJobLike: jobId => http.post(`/jobs/${e(jobId)}/like`),
  toggleJobRepost: jobId => http.post(`/jobs/${e(jobId)}/repost`),
  posts: ({ page = 1, limit = 10, communityId } = {}) => http.get('/posts', { query: { page, limit, community_id: communityId } }),
  createPost: body => http.post('/posts', body),
  deletePost: postId => http.del(`/posts/${e(postId)}`),
  togglePostLike: postId => http.post(`/posts/${e(postId)}/like`),
  togglePostRepost: postId => http.post(`/posts/${e(postId)}/repost`),
  postComments: postId => http.get(`/posts/${e(postId)}/comments`),
  addPostComment: (postId, body) => http.post(`/posts/${e(postId)}/comments`, { body }),
  followSuggestions: (limit = 5) => http.get('/suggestions/follow', { query: { limit } }),
  toggleFollow: targetId => http.post(`/follow/${e(targetId)}`),
}

export const company = {
  me: () => http.get('/company/me'),
  jobs: () => http.get('/company/jobs'),
  createJob: body => http.post('/company/jobs', body),
  updateJob: (jobId, body) => http.patch(`/company/jobs/${e(jobId)}`, body),
  archiveJob: jobId => http.del(`/company/jobs/${e(jobId)}`),
  applications: jobId => http.get(`/company/jobs/${e(jobId)}/applications`),
  setApplicationStatus: (applicationId, status) => http.patch(`/company/applications/${e(applicationId)}/status`, { status }),
}

export const organization = {
  get: () => http.get('/me/organization'),
  update: body => http.put('/me/organization', body),
  uploadLogo: file => http.upload('PUT', '/me/organization/logo', { file }),
  uploadCover: file => http.upload('PUT', '/me/organization/cover', { file }),
  uploadDocument: (documentType, file) => http.upload('PUT', `/me/organization/documents/${e(documentType)}`, { file }),
  submit: () => http.post('/me/organization/submit'),
  reviewStatus: () => http.get('/me/organization/review-status'),
}

export const directory = {
  items: (query, opts) => http.get('/directory/items', { ...opts, query }),
  item: id => http.get(`/directory/items/${e(id)}`),
  createItem: body => http.post('/directory/items', body),
  myItems: () => http.get('/directory/items/mine'),
  setItemStatus: (id, status) => http.put(`/directory/items/${e(id)}/status`, { status }),
  startInquiry: (itemId, subject, body) => http.post(`/directory/items/${e(itemId)}/inquiries`, { subject, body }),
  inquiries: received => http.get('/directory/inquiries', { query: { received } }),
  sendInquiry: ({ organizationId, itemId, subject, body }) => http.post('/directory/inquiries', { organization_id: organizationId, item_id: itemId, subject, body }),
  inquiry: id => http.get(`/directory/inquiries/${e(id)}`),
  inquiryMessage: (id, body) => http.post(`/directory/inquiries/${e(id)}/messages`, { body }),
  myInquiries: () => http.get('/inquiries/me'),
}

export const association = {
  me: () => http.get('/association/me'),
  items: () => http.get('/association/items'),
  createItem: body => http.post('/association/items', body),
  inquiries: () => http.get('/association/inquiries'),
  reply: (inquiryId, body) => http.post(`/association/inquiries/${e(inquiryId)}/reply`, { body }),
}

// Contract-shaped help endpoints (snake_case bodies)
export const helpRequests = {
  list: (page = 1, limit = 50) => http.get('/help-requests', { query: { page, limit } }),
  create: body => http.post('/help-requests', body),
  cancel: requestId => http.patch(`/help-requests/${e(requestId)}/cancel`),
  complete: requestId => http.patch(`/help-requests/${e(requestId)}/complete`),
  offer: (requestId, message) => http.post(`/help-requests/${e(requestId)}/offers`, { message }),
  selectOffer: (requestId, offerId) => http.post(`/help-requests/${e(requestId)}/offers/${e(offerId)}/select`),
  respond: (requestId, accept) => http.post(`/help-requests/${e(requestId)}/assignment/respond`, { accept }),
  feedback: (requestId, rating, comment) => http.post(`/help-requests/${e(requestId)}/feedback`, { rating, comment }),
  conversation: requestId => http.get(`/conversations/${e(requestId)}`),
  sendMessage: (requestId, text) => http.post(`/conversations/${e(requestId)}/messages`, { text_body: text }),
}

// Original help endpoints (camelCase bodies, documented responses)
export const help = {
  create: body => http.post('/help/requests', body),
  mine: (page = 1, pageSize = 50) => http.get('/help/requests/mine', { query: { page, pageSize } }),
  open: (query = {}) => http.get('/help/requests/open', { query: { page: 1, pageSize: 50, ...query } }),
  get: id => http.get(`/help/requests/${e(id)}`),
  offer: (id, message) => http.post(`/help/requests/${e(id)}/offers`, { message }),
  matches: id => http.get(`/help/requests/${e(id)}/matches`),
  accept: (id, offerId) => http.post(`/help/requests/${e(id)}/accept`, { offerId }),
  confirm: id => http.post(`/help/requests/${e(id)}/confirm`),
  decline: id => http.post(`/help/requests/${e(id)}/decline`),
  start: id => http.post(`/help/requests/${e(id)}/start`),
  cancel: id => http.post(`/help/requests/${e(id)}/cancel`),
  complete: id => http.post(`/help/requests/${e(id)}/complete`),
  messages: id => http.get(`/help/requests/${e(id)}/messages`),
  sendMessage: (id, text) => http.post(`/help/requests/${e(id)}/messages`, { text }),
  feedback: (id, rating, comment) => http.post(`/help/requests/${e(id)}/feedback`, { rating, comment }),
  safetyReport: (id, description) => http.post(`/help/requests/${e(id)}/safety-report`, { description }),
}

export const safety = {
  report: ({ reportedUserId, requestId, description }) => http.post('/safety-reports', { reported_user_id: reportedUserId, request_id: requestId || null, description }),
  mine: () => http.get('/safety-reports/me'),
}

export const volunteer = {
  me: () => http.get('/volunteer/me'),
  patchMe: body => http.patch('/volunteer/me', body),
  trainingQuestions: () => http.get('/volunteer/training/questions'),
  trainingSubmit: answers => http.post('/volunteer/training/submit', { answers }),
  profile: () => http.get('/me/volunteer-profile'),
  updateProfile: body => http.put('/me/volunteer-profile', body),
  location: () => http.get('/me/volunteer-location'),
  updateLocation: body => http.put('/me/volunteer-location', body),
  verification: () => http.get('/me/verification'),
  uploadEvidence: (evidenceType, file) => http.upload('POST', '/me/verification/evidence', { evidenceType, file }),
  socialLinks: links => http.put('/me/verification/social-links', { links }),
  interviewSlots: date => http.get('/interview-slots', { query: { date } }),
  bookInterview: interviewSlotId => http.post('/me/verification/interview', { interviewSlotId }),
  changeInterview: interviewSlotId => http.put('/me/verification/interview', { interviewSlotId }),
  cancelInterview: () => http.del('/me/verification/interview'),
  availability: () => http.get('/me/availability'),
  setAvailability: slots => http.put('/me/availability', { slots }),
  training: () => http.get('/me/training'),
  quiz: () => http.get('/me/training/quiz'),
  submitQuiz: answers => http.post('/me/training/quiz/attempts', { answers }),
  submitModuleAttempt: (moduleId, score) => http.post(`/me/training/${e(moduleId)}/attempts`, { score }),
}

export const admin = {
  // Contract-shaped
  overview: () => http.get('/admin/overview'),
  organizations: (query = {}) => http.get('/admin/organizations', { query: { page: 1, limit: 50, ...query } }),
  reviewOrganization: (orgId, decision, note) => http.patch(`/admin/organizations/${e(orgId)}/review`, { decision, note }),
  volunteers: (query = {}) => http.get('/admin/volunteers', { query: { page: 1, limit: 50, ...query } }),
  verifyVolunteer: (volunteerId, status, note) => http.patch(`/admin/volunteers/${e(volunteerId)}/verify`, { status, note }),
  resolveSafetyReportContract: (reportId, resolution, suspendUser) => http.patch(`/admin/safety-reports/${e(reportId)}/resolve`, { resolution, suspend_user: !!suspendUser }),
  audits: (page = 1, limit = 10) => http.get('/admin/audits', { query: { page, limit } }),
  // Review queues
  volunteerReviews: (query = {}) => http.get('/admin/volunteer-reviews', { query: { page: 1, pageSize: 50, ...query } }),
  volunteerReview: reviewId => http.get(`/admin/volunteer-reviews/${e(reviewId)}`),
  decideVolunteerReview: (reviewId, approve, notes) => http.post(`/admin/volunteer-reviews/${e(reviewId)}/decision`, { approve, notes }),
  organizationReviews: (query = {}) => http.get('/admin/organization-reviews', { query: { page: 1, pageSize: 50, ...query } }),
  organizationReview: reviewId => http.get(`/admin/organization-reviews/${e(reviewId)}`),
  decideOrganizationReview: (reviewId, approve, notes) => http.post(`/admin/organization-reviews/${e(reviewId)}/decision`, { approve, notes }),
  // Interview slots
  interviewSlots: () => http.get('/admin/interview-slots'),
  createInterviewSlot: (startsAt, durationMinutes) => http.post('/admin/interview-slots', { startsAt, durationMinutes }),
  deleteInterviewSlot: slotId => http.del(`/admin/interview-slots/${e(slotId)}`),
  // Users
  users: (query = {}) => http.get('/admin/users', { query: { page: 1, pageSize: 20, ...query } }),
  suspendUser: (userId, suspend, reason) => http.put(`/admin/users/${e(userId)}/suspension`, { suspend, reason }),
  banUser: (userId, reason) => http.post(`/admin/users/${e(userId)}/ban`, { reason }),
  deleteUser: userId => http.del(`/admin/users/${e(userId)}`),
  deletionRequests: (query = {}) => http.get('/admin/deletion-requests', { query: { page: 1, pageSize: 20, ...query } }),
  resolveDeletionRequest: (id, approve, notes) => http.post(`/admin/deletion-requests/${e(id)}/resolve`, { approve, notes }),
  // Safety reports
  safetyReports: (query = {}) => http.get('/admin/safety-reports', { query: { page: 1, pageSize: 50, ...query } }),
  safetyReport: reportId => http.get(`/admin/safety-reports/${e(reportId)}`),
  resolveSafetyReport: (reportId, { status = 'resolved', resolution, suspendUser = false }) => http.post(`/admin/safety-reports/${e(reportId)}/resolve`, { status, resolution, suspendUser }),
  audit: (page = 1, pageSize = 10) => http.get('/admin/audit', { query: { page, pageSize } }),
}

export const places = {
  facilityTypes: () => http.get('/places/facility-types', pub),
  list: (query = {}) => http.get('/places', { query: { page: 1, pageSize: 50, ...query } }),
  create: body => http.post('/places', body),
  get: id => http.get(`/places/${e(id)}`),
  review: (id, rating, comment) => http.put(`/places/${e(id)}/review`, { rating, comment }),
  obstacles: () => http.get('/places/obstacles'),
  reportObstacle: ({ placeId, description, latitude = 0, longitude = 0 }) => http.post('/places/obstacles', { placeId: placeId || null, description, latitude, longitude }),
  allObstacles: () => http.get('/places/obstacles/all'),
  setObstacleStatus: (id, status) => http.put(`/places/obstacles/${e(id)}/status`, { status }),
}

export const assist = {
  reportObstacle: ({ placeId, description, latitude, longitude }) => http.post('/obstacles', { place_id: placeId || null, description, latitude, longitude }),
  resolveObstacle: obstacleId => http.patch(`/obstacles/${e(obstacleId)}/resolve`),
  phrases: () => http.get('/tools/phrases'),
  addPhrase: text => http.post('/tools/phrases', { text }),
  deletePhrase: phraseId => http.del(`/tools/phrases/${e(phraseId)}`),
}

export const sos = {
  contacts: () => http.get('/sos/contacts'),
  addContact: (displayName, destination) => http.post('/sos/contacts', { displayName, destination }),
  deleteContact: id => http.del(`/sos/contacts/${e(id)}`),
  alert: ({ latitude, longitude, message }) => http.post('/sos/alerts', { latitude, longitude, message }),
  myAlerts: () => http.get('/sos/alerts/mine'),
}

export const shops = {
  list: (query = {}) => http.get('/shops', { query: { page: 1, pageSize: 20, ...query } }),
  get: id => http.get(`/shops/${e(id)}`),
  myProducts: () => http.get('/shops/mine/products'),
  addProduct: body => http.post('/shops/products', body),
  updateProduct: (id, body) => http.put(`/shops/products/${e(id)}`, body),
  deleteProduct: id => http.del(`/shops/products/${e(id)}`),
}

export const social = {
  communities: opts => http.get('/social/communities', opts),
  createCommunity: body => http.post('/social/communities', body),
  join: id => http.post(`/social/communities/${e(id)}/join`),
  leave: id => http.del(`/social/communities/${e(id)}/join`),
  // query: communityId, authorId, following, page, pageSize
  posts: (query = {}, opts) => http.get('/social/posts', { ...opts, query: { page: 1, pageSize: 20, ...query } }),
  createPost: body => http.post('/social/posts', body),
  addMedia: (id, file, altText) => http.upload('POST', `/social/posts/${e(id)}/media`, { file, altText }),
  addVideo: (id, file, transcript) => http.upload('POST', `/social/posts/${e(id)}/video`, { file, transcript }),
  post: (id, opts) => http.get(`/social/posts/${e(id)}`, opts),
  hidePost: id => http.del(`/social/posts/${e(id)}`),
  comment: (id, body) => http.post(`/social/posts/${e(id)}/comments`, { body }),
  react: (id, type = 'like') => http.put(`/social/posts/${e(id)}/reaction`, { type }),
  unreact: id => http.del(`/social/posts/${e(id)}/reaction`),
  repost: (id, comment) => http.put(`/social/posts/${e(id)}/repost`, { comment }),
  unrepost: id => http.del(`/social/posts/${e(id)}/repost`),
  reportPost: (id, reason) => http.post(`/social/posts/${e(id)}/report`, { reason }),
  reportComment: (id, reason) => http.post(`/social/comments/${e(id)}/report`, { reason }),
  user: id => http.get(`/social/users/${e(id)}`),
  followUser: id => http.put(`/social/users/${e(id)}/follow`),
  unfollowUser: id => http.del(`/social/users/${e(id)}/follow`),
  followOrganization: id => http.put(`/social/organizations/${e(id)}/follow`),
  unfollowOrganization: id => http.del(`/social/organizations/${e(id)}/follow`),
  reports: (query = {}) => http.get('/social/reports', { query }),
  resolveReport: (id, hide, resolution) => http.post(`/social/reports/${e(id)}/resolve`, { hide, resolution }),
}

export const chat = {
  conversations: opts => http.get('/chat/conversations', opts),
  open: userId => http.post('/chat/conversations', { userId }),
  messages: (id, page = 1, pageSize = 50, opts) => http.get(`/chat/conversations/${e(id)}/messages`, { ...opts, query: { page, pageSize } }),
  send: (id, body) => http.post(`/chat/conversations/${e(id)}/messages`, { body }),
  markRead: id => http.put(`/chat/conversations/${e(id)}/read`),
}

export const uploads = {
  // purpose: logo|cover|commercial_reg|tax_card|address_proof|license|id_front|id_back|selfie|post_media
  upload: (file, purpose) => http.upload('POST', '/uploads', { file, purpose }),
}

export const files = {
  link: key => http.get('/files/link', { query: { key } }),
  // Signed download; normally opened directly through the URL returned by files.link
  get: ({ key, expires, signature }) => http.get('/files', { query: { key, expires, signature } }),
}

export const stats = {
  public: () => http.get('/stats/public', pub),
  admin: () => http.get('/stats/admin'),
}

export const landing = {
  interest: body => http.post('/landing/interest', body, pub),
  contact: body => http.post('/landing/contact', body, pub),
  subscribe: (email, website = '') => http.post('/landing/subscribe', { email, website }, pub),
  stats: () => http.get('/landing/stats', pub),
  admin: kind => http.get(`/landing/admin/${e(kind)}`),
}
