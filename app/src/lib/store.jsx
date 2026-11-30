import { createContext, useContext, useEffect, useState } from 'react'
import { seed } from './data.js'

const KEY = 'hamzet-wasl-demo-v2'
const Store = createContext(null)
const today = () => new Date().toISOString().slice(0, 10)
const id = p => p + Math.random().toString(36).slice(2, 8)

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? seed() } catch { return seed() }
}

export function StoreProvider({ children }) {
  const [db, setDb] = useState(load)
  const [session, setSession] = useState(() => sessionStorage.getItem('hw-user'))
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(db)) }, [db])
  useEffect(() => {
    if (session) sessionStorage.setItem('hw-user', session)
    else sessionStorage.removeItem('hw-user')
  }, [session])

  const update = fn => setDb(prev => fn(structuredClone(prev)) ?? prev)
  const me = db.users.find(u => u.user_id === session) ?? null

  const actions = {
    signIn: userId => setSession(userId),
    signOut: () => setSession(null),
    reset: () => { setDb(seed()) },

    // Public registration: admin role is strictly blocked per uc01 & seq01.
    registerUser: ({ role, email, password = '', display_name, city, phone = '', need_types = [], extra_accommodations = [], consent_needs = false, work_arrangements = ['remote', 'hybrid'], employment_types = ['full_time', 'part_time'], volunteer = null, organization = null }) => {
      if (role === 'admin') throw new Error('لا يمكن إنشاء حساب أدمن من التسجيل العام')
      const userId = id('u')
      update(d => {
        if (d.users.some(u => u.email.toLowerCase() === email.toLowerCase())) return d
        d.users.push({ user_id: userId, role, email: email.trim(), password, display_name: display_name.trim(), city, phone, avatar: null, account_status: 'active', bio: '', interests: [], skills: [] })
        if (role === 'disabled_user') {
          let consentId = null
          if (consent_needs) {
            consentId = id('c')
            d.consents.push({ consent_id: consentId, user_id: userId, purpose: 'store_declared_needs', granted_at: today(), withdrawn_at: null })
          }
          d.seekerProfiles[userId] = {
            need_types: consent_needs ? need_types : [],
            consent_id: consentId,
            extra_accommodations,
            work_arrangements,
            employment_types,
            skills: [],
          }
        }
        if (role === 'volunteer' && volunteer) {
          d.volunteers[userId] = { ...volunteer, verification_status: 'pending', training_passed: false, rating: 0, completed: 0 }
        }
        if ((role === 'company' || role === 'association') && organization) {
          d.organizations.push({ ...organization, organization_id: id('o'), owner_user_id: userId, organization_type: role, city, approval_status: 'pending' })
        }
        return d
      })
      return userId
    },

    withdrawConsent: userId => update(d => {
      d.consents.filter(c => c.user_id === userId && !c.withdrawn_at).forEach(c => { c.withdrawn_at = today() })
      if (d.seekerProfiles[userId]) {
        d.seekerProfiles[userId].need_types = []
        d.seekerProfiles[userId].consent_id = null
      }
      return d
    }),

    // Account basics: name, email, phone, city, photo (data URL)
    updateUser: (userId, patch) => update(d => {
      const u = d.users.find(x => x.user_id === userId)
      if (!u) return d
      Object.assign(u, patch)
      return d
    }),

    changePassword: (userId, password) => update(d => {
      const u = d.users.find(x => x.user_id === userId)
      if (u) u.password = password
      return d
    }),

    updateOrganization: (orgId, patch) => update(d => {
      const o = d.organizations.find(x => x.organization_id === orgId)
      if (o) Object.assign(o, patch)
      return d
    }),

    // Removes the account and everything that belongs to it, then ends the session
    deleteAccount: userId => {
      update(d => {
        const orgIds = d.organizations.filter(o => o.owner_user_id === userId).map(o => o.organization_id)
        const jobIds = d.jobs.filter(j => orgIds.includes(j.organization_id)).map(j => j.job_id)
        d.users = d.users.filter(u => u.user_id !== userId)
        delete d.seekerProfiles[userId]
        delete d.volunteers[userId]
        d.consents = d.consents.filter(c => c.user_id !== userId)
        d.organizations = d.organizations.filter(o => !orgIds.includes(o.organization_id))
        d.directoryItems = d.directoryItems.filter(i => !orgIds.includes(i.organization_id))
        d.jobs = d.jobs.filter(j => !jobIds.includes(j.job_id))
        d.applications = d.applications.filter(a => a.applicant_id !== userId && !jobIds.includes(a.job_id))
        d.helpRequests = d.helpRequests.filter(r => r.requester_id !== userId)
        d.offers = d.offers.filter(o => o.volunteer_id !== userId)
        return d
      })
      setSession(null)
    },

    updateProfile: (userId, patch) => update(d => { Object.assign(d.seekerProfiles[userId], patch); return d }),

    updateVolunteerLocation: (userId, patch) => update(d => {
      if (!d.volunteers[userId]) return d
      Object.assign(d.volunteers[userId], patch)
      const u = d.users.find(x => x.user_id === userId)
      if (u && patch.service_area) u.city = patch.service_area
      return d
    }),

    // Updates USER_PROFILE.bio, USER_INTEREST, and user skills (synced with job matching profile).
    updateAccountSettings: (userId, { bio, interests, skills }) => update(d => {
      const u = d.users.find(x => x.user_id === userId)
      if (!u) return d
      u.bio = bio
      u.interests = interests
      u.skills = skills
      if (d.seekerProfiles[userId]) {
        d.seekerProfiles[userId].skills = skills
      }
      return d
    }),

    // UK(job_id, applicant_id): one application per user per job.
    apply: (jobId, applicantId, text, sharedNeeds) => update(d => {
      if (d.applications.some(a => a.job_id === jobId && a.applicant_id === applicantId)) return d
      d.applications.push({ application_id: id('a'), job_id: jobId, applicant_id: applicantId, application_text: text, voluntarily_shared_needs: sharedNeeds, status: 'submitted', submitted_at: today() })
      return d
    }),

    setApplicationStatus: (applicationId, status, actorId) => update(d => {
      const a = d.applications.find(x => x.application_id === applicationId)
      d.statusChanges.push({ change_id: id('s'), application_id: applicationId, actor_user_id: actorId, previous_status: a.status, new_status: status, changed_at: today() })
      a.status = status
      return d
    }),

    // Only approved companies can publish jobs (seq04).
    publishJob: job => update(d => {
      const org = d.organizations.find(o => o.organization_id === job.organization_id)
      if (!org || org.approval_status !== 'approved' || org.organization_type !== 'company') return d
      d.jobs.unshift({ ...job, job_id: id('j'), status: 'published', published_at: today() })
      return d
    }),

    createRequest: req => update(d => { d.helpRequests.unshift({ ...req, request_id: id('r'), status: 'open', created_at: today() }); return d }),

    submitOffer: (requestId, volunteerId, message) => update(d => {
      if (d.offers.some(o => o.request_id === requestId && o.volunteer_id === volunteerId)) return d
      d.offers.push({ offer_id: id('f'), request_id: requestId, volunteer_id: volunteerId, message, status: 'pending', created_at: today() })
      return d
    }),

    selectOffer: offerId => update(d => {
      const offer = d.offers.find(o => o.offer_id === offerId)
      const req = d.helpRequests.find(r => r.request_id === offer.request_id)
      if (req.status !== 'open' || d.assignments[req.request_id]) return d
      d.offers.filter(o => o.request_id === req.request_id).forEach(o => { o.status = o.offer_id === offerId ? 'selected' : 'not_selected' })
      d.assignments[req.request_id] = { request_id: req.request_id, offer_id: offerId, requester_accepted_at: today(), volunteer_accepted_at: null, status: 'awaiting_volunteer' }
      req.status = 'accepted'
      return d
    }),

    respondToSelection: (requestId, accept) => update(d => {
      const asg = d.assignments[requestId]
      const req = d.helpRequests.find(r => r.request_id === requestId)
      const offer = d.offers.find(o => o.offer_id === asg.offer_id)
      if (accept) {
        asg.volunteer_accepted_at = today()
        asg.status = 'mutually_accepted'
        req.status = 'in_progress'
        offer.status = 'accepted'
        d.conversations[requestId] = { conversation_id: id('c'), request_id: requestId, opened_at: today(), messages: [] }
      } else {
        delete d.assignments[requestId]
        offer.status = 'declined'
        d.offers.filter(o => o.request_id === requestId && o.status === 'not_selected').forEach(o => { o.status = 'pending' })
        req.status = 'open'
      }
      return d
    }),

    sendMessage: (requestId, senderId, text) => update(d => {
      d.conversations[requestId].messages.push({ message_id: id('m'), sender_id: senderId, text_body: text, sent_at: new Date().toISOString() })
      return d
    }),

    completeRequest: requestId => update(d => { d.helpRequests.find(r => r.request_id === requestId).status = 'completed'; return d }),

    // HELP_FEEDBACK: UK(request_id, author_id)
    submitFeedback: (requestId, authorId, ratedUserId, rating, comment) => update(d => {
      if (d.feedbacks.some(f => f.request_id === requestId && f.author_id === authorId)) return d
      d.feedbacks.push({ feedback_id: id('fb'), request_id: requestId, author_id: authorId, rated_user_id: ratedUserId, rating, comment, created_at: today() })
      return d
    }),

    // SAFETY_REPORT: can be filed at any stage (seq03)
    submitSafetyReport: (reporterId, reportedUserId, requestId, description) => update(d => {
      d.safetyReports.unshift({ report_id: id('sr'), reporter_id: reporterId, reported_user_id: reportedUserId, request_id: requestId, reviewer_id: null, description, status: 'open', resolution: '', created_at: today(), resolved_at: null })
      return d
    }),

    passTraining: volunteerId => update(d => {
      if (d.volunteers[volunteerId]) d.volunteers[volunteerId].training_passed = true
      return d
    }),

    // Association directory & inquiries (approved associations only)
    publishDirectoryItem: item => update(d => {
      const org = d.organizations.find(o => o.organization_id === item.organization_id)
      if (!org || org.approval_status !== 'approved' || org.organization_type !== 'association') return d
      d.directoryItems.unshift({ ...item, item_id: id('d'), publication_status: 'published' })
      return d
    }),

    sendInquiry: (orgId, itemId, senderId, subject, body) => update(d => {
      d.inquiries.unshift({ inquiry_id: id('inq'), organization_id: orgId, item_id: itemId, sender_id: senderId, subject, status: 'open', created_at: today(), messages: [{ message_id: id('im'), sender_id: senderId, body, sent_at: today() }] })
      return d
    }),

    replyInquiry: (inquiryId, senderId, body) => update(d => {
      const inq = d.inquiries.find(x => x.inquiry_id === inquiryId)
      inq.messages.push({ message_id: id('im'), sender_id: senderId, body, sent_at: today() })
      inq.status = 'replied'
      return d
    }),

    reportObstacle: (reporterId, placeId, description) => update(d => {
      d.obstacles.unshift({ obstacle_id: id('ob'), reporter_id: reporterId, place_id: placeId || null, description, status: 'active', reported_at: today() })
      return d
    }),

    // Admin actions (all recorded in ADMIN_AUDIT)
    reviewOrganization: (adminId, orgId, decision) => update(d => {
      const org = d.organizations.find(o => o.organization_id === orgId)
      org.approval_status = decision
      d.audits.unshift({ audit_id: id('au'), actor_user_id: adminId, action: 'review_organization', target_type: 'organization', target_id: orgId, outcome: decision, occurred_at: today() })
      return d
    }),

    verifyVolunteer: (adminId, volunteerId, status) => update(d => {
      d.volunteers[volunteerId].verification_status = status
      d.audits.unshift({ audit_id: id('au'), actor_user_id: adminId, action: 'verify_volunteer', target_type: 'volunteer', target_id: volunteerId, outcome: status, occurred_at: today() })
      return d
    }),

    resolveSafetyReport: (adminId, reportId, resolution, suspendUser) => update(d => {
      const r = d.safetyReports.find(x => x.report_id === reportId)
      r.reviewer_id = adminId
      r.status = 'resolved'
      r.resolution = resolution
      r.resolved_at = today()
      if (suspendUser && r.reported_user_id) {
        const u = d.users.find(x => x.user_id === r.reported_user_id)
        if (u) u.account_status = 'suspended'
      }
      d.audits.unshift({ audit_id: id('au'), actor_user_id: adminId, action: suspendUser ? 'suspend_user' : 'resolve_report', target_type: 'safety_report', target_id: reportId, outcome: resolution, occurred_at: today() })
      return d
    }),

    createPost: (authorId, communityId, body, mediaAlt = '') => update(d => {
      d.posts.unshift({ post_id: id('ps'), author_id: authorId, community_id: communityId, body, media_alt: mediaAlt, created_at: today(), reactions: [], comments: [] })
      return d
    }),

    toggleReaction: (postId, userId) => update(d => {
      const p = d.posts.find(x => x.post_id === postId)
      p.reactions = p.reactions.includes(userId) ? p.reactions.filter(u => u !== userId) : [...p.reactions, userId]
      return d
    }),

    addComment: (postId, authorId, body) => update(d => {
      d.posts.find(x => x.post_id === postId).comments.push({ comment_id: id('cm'), author_id: authorId, body, created_at: today() })
      return d
    }),

    toggleJobLike: (jobId, userId) => update(d => {
      d.jobSocial ??= {}
      const s = d.jobSocial[jobId] ??= { likes: [], reposts: [], comments: [] }
      s.likes = s.likes.includes(userId) ? s.likes.filter(u => u !== userId) : [...s.likes, userId]
      return d
    }),

    toggleJobRepost: (jobId, userId) => update(d => {
      d.jobSocial ??= {}
      const s = d.jobSocial[jobId] ??= { likes: [], reposts: [], comments: [] }
      s.reposts = s.reposts.includes(userId) ? s.reposts.filter(u => u !== userId) : [...s.reposts, userId]
      return d
    }),

    addJobComment: (jobId, authorId, body) => update(d => {
      d.jobSocial ??= {}
      const s = d.jobSocial[jobId] ??= { likes: [], reposts: [], comments: [] }
      s.comments.push({ comment_id: id('jc'), author_id: authorId, body, created_at: today() })
      return d
    }),

    addUserPost: (authorId, { kind, body, mediaAlt = '', transcript = '' }) => update(d => {
      d.userPosts ??= []
      d.userPosts.unshift({ post_id: id('up'), author_id: authorId, kind, body, mediaAlt, transcript, created_at: today(), likes: [], reposts: [], comments: [] })
      return d
    }),

    toggleUserPostAction: (postId, userId, field) => update(d => {
      const p = d.userPosts?.find(x => x.post_id === postId)
      if (!p) return d
      p[field] = p[field].includes(userId) ? p[field].filter(u => u !== userId) : [...p[field], userId]
      return d
    }),

    addUserPostComment: (postId, authorId, body) => update(d => {
      const p = d.userPosts?.find(x => x.post_id === postId)
      if (p) p.comments.push({ comment_id: id('upc'), author_id: authorId, body, created_at: today() })
      return d
    }),

    toggleFollow: (userId, targetId) => update(d => {
      d.following ??= {}
      const list = d.following[userId] ?? []
      d.following[userId] = list.includes(targetId) ? list.filter(x => x !== targetId) : [...list, targetId]
      return d
    }),
  }

  return <Store.Provider value={{ db, me, searchQuery, setSearchQuery, ...actions }}>{children}</Store.Provider>
}

export const useStore = () => useContext(Store)
