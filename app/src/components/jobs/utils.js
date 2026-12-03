// Shared helpers for the seeker job feed and applications screens.
// Every server payload is read defensively: lists may be arrays or { items }, fields may be camelCase or snake_case.
import { safeUrl } from '@/lib/api/client'
import { pick, reasons as normalizeReasons } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

export const focusRing = 'focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'

// Quiet social action: grey text, mist fill only when pressed
export const actionClass = on => cn(
  'inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-[14px] font-medium transition-colors',
  focusRing,
  on ? 'bg-[#E3EFEF] text-[#174B4E]' : 'text-[#595959] hover:bg-[#172B2C]/5 hover:text-[#172B2C]',
)

const dayMonth = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { day: 'numeric', month: 'long' })
export function formatDay(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? String(iso) : dayMonth.format(d)
}

const num = v => {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

// JobDto → the shape the job card renders. score stays null when the server did not rank the job.
export function normalizeJob(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  const orgObj = r.organization && typeof r.organization === 'object' ? r.organization : {}
  const score = pick(r, 'score', 'matchScore', 'match_score')
  return {
    id: String(pick(r, 'jobId', 'id', 'job_id') ?? ''),
    title: pick(r, 'title') || 'وظيفة',
    description: pick(r, 'description') || '',
    orgId: String(pick(r, 'organizationId', 'organization_id') ?? pick(orgObj, 'id', 'organizationId') ?? ''),
    orgName: pick(r, 'organizationName', 'organization_name') || pick(orgObj, 'name') || 'جهة توظيف',
    workArrangement: pick(r, 'workArrangement', 'work_arrangement') || '',
    employmentType: pick(r, 'employmentType', 'employment_type') || '',
    location: pick(r, 'location') || '',
    publishedAt: pick(r, 'publishedAt', 'published_at', 'createdAt'),
    accessibilityInformation: pick(r, 'accessibilityInformation', 'accessibility_information') || '',
    accommodations: Array.isArray(r.accommodations) ? r.accommodations : [],
    skills: Array.isArray(r.skills) ? r.skills : [],
    applied: !!pick(r, 'applied'),
    likesCount: num(pick(r, 'reactionsCount', 'likesCount', 'likes_count')),
    repostsCount: num(pick(r, 'repostsCount', 'reposts_count')),
    commentsCount: num(pick(r, 'commentsCount', 'comments_count')),
    liked: !!pick(r, 'myReaction', 'liked'),
    reposted: !!pick(r, 'reposted'),
    score: score === undefined || score === null || !Number.isFinite(Number(score)) ? null : Math.round(Number(score)),
    reasons: normalizeReasons(pick(r, 'reasons', 'matchReasons', 'match_reasons')),
  }
}

// PostDto → the shape the post card renders. Media URLs always go through safeUrl.
export function normalizePost(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  const media = Array.isArray(r.media) ? r.media : []
  const isVideo = m => String(pick(m, 'mediaType', 'media_type') || '').toLowerCase().includes('video')
  const image = media.find(m => !isVideo(m))
  const video = media.find(isVideo)
  return {
    id: String(pick(r, 'postId', 'id', 'post_id') ?? ''),
    authorId: String(pick(r, 'authorId', 'author_id') ?? pick(r.author, 'userId', 'id') ?? ''),
    authorName: pick(r, 'authorName', 'author_name') || pick(r.author, 'displayName', 'name') || 'عضو',
    authorAvatar: safeUrl(pick(r, 'authorAvatarUrl', 'authorAvatar')),
    body: pick(r, 'body', 'content') || '',
    createdAt: pick(r, 'createdAt', 'created_at'),
    imageUrl: safeUrl(pick(image, 'url')),
    imageAlt: pick(image, 'altText', 'alt_text') || '',
    videoUrl: safeUrl(pick(video, 'url')),
    transcript: pick(video, 'transcript') || '',
    likesCount: num(pick(r, 'reactionsCount', 'likesCount')),
    repostsCount: num(pick(r, 'repostsCount')),
    commentsCount: num(pick(r, 'commentsCount')),
    liked: !!pick(r, 'myReaction', 'liked'),
    reposted: !!pick(r, 'reposted'),
  }
}

export function normalizeComment(raw, i = 0) {
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    id: String(pick(r, 'commentId', 'id', 'comment_id') ?? `c${i}`),
    authorId: String(pick(r, 'authorId', 'author_id') ?? pick(r.author, 'userId', 'id') ?? ''),
    authorName: pick(r, 'authorName', 'author_name') || pick(r.author, 'displayName', 'name') || 'عضو',
    body: pick(r, 'body', 'text', 'content') || '',
  }
}

// ApplicationDto (GET /applications/me)
export function normalizeApplication(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    id: String(pick(r, 'applicationId', 'id', 'application_id') ?? ''),
    jobId: String(pick(r, 'jobId', 'job_id') ?? ''),
    jobTitle: pick(r, 'jobTitle', 'job_title') || 'وظيفة',
    status: pick(r, 'status') || 'submitted',
    submittedAt: pick(r, 'submittedAt', 'submitted_at', 'createdAt'),
    sharedNeeds: pick(r, 'voluntarilySharedNeeds', 'voluntarily_shared_needs') || '',
  }
}

// Arabic count phrase for jobs
export function jobsCountLabel(n) {
  if (n === 0) return 'لا توجد وظائف'
  if (n === 1) return 'وظيفة واحدة'
  if (n === 2) return 'وظيفتان'
  return null
}

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const VIDEO_TYPES = ['video/mp4', 'video/webm']

export const APPLICATION_STEPS = ['submitted', 'under_review', 'interview', 'accepted']
