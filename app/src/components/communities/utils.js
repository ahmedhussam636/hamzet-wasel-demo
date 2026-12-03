// Shared helpers for the communities screen: DTO → view models and upload checks.
import { safeUrl } from '@/lib/api/client'
import { items, pick } from '@/lib/api/normalize'

export const POSTS_PAGE_SIZE = 30

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
export const IMAGE_MAX_BYTES = 10 * 1024 * 1024
export const VIDEO_TYPES = ['video/mp4', 'video/webm']
export const VIDEO_MAX_BYTES = 50 * 1024 * 1024 // POST /social/posts/{id}/video: mp4/webm up to 50 MB

// Returns an Arabic error message, or '' when the file is acceptable
export function imageError(file) {
  if (!file) return ''
  if (!IMAGE_TYPES.includes(file.type)) return 'صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP أو GIF.'
  if (file.size > IMAGE_MAX_BYTES) return 'حجم الصورة أكبر من الحد المسموح (10 ميجابايت).'
  return ''
}

export function videoError(file) {
  if (!file) return ''
  if (!VIDEO_TYPES.includes(file.type)) return 'صيغة الفيديو غير مدعومة. استخدم MP4 أو WebM فقط.'
  if (file.size > VIDEO_MAX_BYTES) return 'حجم الفيديو أكبر من الحد المسموح (50 ميجابايت).'
  return ''
}

export const communityId = c => pick(c, 'communityId', 'id')

// CommunityDto → what the sidebar and composer render
export function communityView(c) {
  return {
    id: String(communityId(c) ?? ''),
    name: pick(c, 'name', 'title') || 'مجتمع',
    joined: !!pick(c, 'joined', 'isJoined', 'isMember'),
    membersCount: Number(pick(c, 'membersCount') || 0),
  }
}

// PostDto → flat object for <PostItem>
export function postView(post, meId) {
  const media = items(pick(post, 'media') || [])
  const isVideo = m => String(pick(m, 'mediaType') || '').toLowerCase().includes('video')
  const image = media.find(m => !isVideo(m))
  const video = media.find(isVideo)
  const authorId = pick(post, 'authorId', 'author_id')
  return {
    id: String(pick(post, 'postId', 'id') ?? ''),
    authorId: authorId ? String(authorId) : '',
    authorName: pick(post, 'authorName') || 'عضو',
    communityName: pick(post, 'communityName') || '',
    body: pick(post, 'body') || '',
    createdAt: pick(post, 'createdAt'),
    likes: Number(pick(post, 'reactionsCount', 'reactionCount') || 0),
    liked: !!pick(post, 'myReaction'),
    commentsCount: Number(pick(post, 'commentsCount') || 0),
    reposts: Number(pick(post, 'repostsCount') || 0),
    reposted: !!pick(post, 'reposted'),
    imageUrl: safeUrl(pick(image, 'url')),
    imageAlt: pick(image, 'altText') || 'صورة المنشور',
    videoUrl: safeUrl(pick(video, 'url')),
    transcript: pick(video, 'transcript') || '',
    isMine: !!authorId && String(authorId) === String(meId ?? ''),
  }
}

// CommentDto → view model
export function commentView(c) {
  return {
    id: String(pick(c, 'commentId', 'id') ?? ''),
    authorId: String(pick(c, 'authorId', 'author_id') ?? ''),
    authorName: pick(c, 'authorName') || 'عضو',
    body: pick(c, 'body') || '',
  }
}
