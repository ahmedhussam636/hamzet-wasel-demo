import { useCallback, useState } from 'react'
import { Activity } from '@/components/ui/activity-with-number-flow'
import { PostCard } from '@/components/ui/post-card'
import { PopUp, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/toast'
import { feed as feedApi, social as socialApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { useStore } from '@/lib/store'
import { CommentThread } from './comment-thread'
import { useComments, useOptimisticToggle } from './hooks'
import { formatDay } from './utils'

// One member post from GET /posts with Image-2 style card, 3-dots menu,
// optimistic uploading state, and like/repost/bookmark/comments actions.
export function UserPostCard({ post, onHidePost, onBlockAuthor }) {
  const { me } = useStore()
  const { toast } = useToast()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const [following, setFollowing] = useState(!!post.followingAuthor)
  const [reportOpen, setReportOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reporting, setReporting] = useState(false)

  const isMine = !!post.authorId && String(post.authorId) === String(me?.user_id)

  const like = useOptimisticToggle(post.liked, post.likesCount, {
    on: useCallback(() => socialApi.react(post.id, 'like'), [post.id]),
    off: useCallback(() => socialApi.unreact(post.id), [post.id]),
    failMessage: 'تعذر تحديث الإعجاب',
  })
  const repost = useOptimisticToggle(post.reposted, post.repostsCount, {
    on: useCallback(() => socialApi.repost(post.id, ''), [post.id]),
    off: useCallback(() => socialApi.unrepost(post.id), [post.id]),
    failMessage: 'تعذر إعادة النشر',
    onChange: useCallback(active => toast(active ? 'تمت إعادة نشر المنشور' : 'أُلغيت إعادة النشر', 'info'), [toast]),
  })
  const comments = useComments({
    open: commentsOpen,
    load: useCallback(() => feedApi.postComments(post.id), [post.id]),
    add: useCallback(body => feedApi.addPostComment(post.id, body), [post.id]),
    initialCount: post.commentsCount,
  })

  const postLink = `${window.location.origin}${window.location.pathname}#/jobs?post=${encodeURIComponent(post.id)}`

  const toggleSave = () => {
    setSaved(s => {
      toast(!s ? 'تم حفظ المنشور' : 'أُزيل المنشور من المحفوظات', 'info')
      return !s
    })
  }

  const copyLink = () => {
    navigator.clipboard?.writeText(postLink).catch(() => {})
    toast('تم نسخ رابط المنشور', 'info')
  }

  const shareVia = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: post.authorName || 'منشور على همزة وصل', text: post.body, url: postLink })
        return
      } catch { /* user cancelled or unsupported */ }
    }
    navigator.clipboard?.writeText(`${post.body}\n${postLink}`).catch(() => {})
    toast('تم نسخ المنشور والرابط للمشاركة', 'info')
  }

  const handleFollowToggle = async nextFollow => {
    if (!post.authorId) return
    setFollowing(nextFollow)
    try {
      if (nextFollow) await socialApi.followUser(post.authorId)
      else await socialApi.unfollowUser(post.authorId)
      toast(nextFollow ? `تمت متابعة ${post.authorName}` : `تم إلغاء متابعة ${post.authorName}`, 'info')
    } catch (err) {
      setFollowing(!nextFollow)
      toast(errorMessage(err) || 'تعذر تحديث المتابعة', 'error')
    }
  }

  const submitReport = async () => {
    if (!reportReason.trim() || reporting) return
    setReporting(true)
    try {
      await socialApi.reportPost(post.id, reportReason.trim())
      toast('تم إرسال البلاغ للمراجعة')
      setReportOpen(false)
      setReportReason('')
    } catch (err) {
      toast(errorMessage(err) || 'تعذر إرسال البلاغ', 'error')
    } finally {
      setReporting(false)
    }
  }

  const thread = <CommentThread comments={comments} inputLabel='أضف تعليقاً' />

  const menu = {
    isMine,
    saved,
    following,
    onSave: toggleSave,
    onCopyLink: copyLink,
    onShareVia: shareVia,
    onNotInterested: () => {
      onHidePost?.(post.id)
      toast('لن نعرض لك منشورات مشابهة', 'info')
    },
    onFollow: () => handleFollowToggle(true),
    onUnfollow: () => handleFollowToggle(false),
    onBlock: () => {
      onBlockAuthor?.(post.authorId, post.authorName)
      toast(`تم حظر ${post.authorName}`, 'info')
    },
    onReport: () => setReportOpen(true),
  }

  return (
    <>
      <PostCard
        uploading={!!post.uploading}
        authorName={post.authorName}
        avatarUrl={post.authorAvatar || undefined}
        subtitle={post.createdAt ? <bdi className='tabular-nums'>{formatDay(post.createdAt)}</bdi> : undefined}
        menu={menu}
        body={post.body}
        imageUrl={post.imageUrl || undefined}
        imageAlt={post.imageAlt || 'صورة مرفقة مع المنشور'}
        videoUrl={post.videoUrl || undefined}
        transcript={post.videoUrl ? (post.transcript || 'لم يُرفق نص تفريغ لهذا الفيديو') : undefined}
        footer={
          <div className='border-t border-[#172B2C]/10 pt-2'>
            <Activity
              likes={like.count}
              comments={comments.count}
              reposts={repost.count}
              liked={like.active}
              reposted={repost.active}
              bookmarked={saved}
              commentsOpen={commentsOpen}
              disabled={!!post.uploading || like.pending || repost.pending}
              onLike={like.toggle}
              onComment={() => setCommentsOpen(o => !o)}
              onRepost={repost.toggle}
              onBookmark={toggleSave}
              onShare={shareVia}
            />
          </div>
        }
        modalChildren={thread}
      >
        {commentsOpen && thread}
      </PostCard>

      <PopUp
        open={reportOpen}
        onClose={() => { setReportOpen(false); setReportReason('') }}
        title='الإبلاغ عن المنشور'
        description='أوضح سبب الإبلاغ ليراجعه فريق الأمان.'
        actions={
          <>
            <Button variant='destructive' disabled={reporting || !reportReason.trim()} onClick={submitReport}>
              {reporting ? 'جارٍ الإرسال…' : 'إرسال البلاغ'}
            </Button>
            <Button variant='outline' onClick={() => { setReportOpen(false); setReportReason('') }}>إلغاء</Button>
          </>
        }
      >
        <textarea
          rows={3}
          value={reportReason}
          onChange={e => setReportReason(e.target.value)}
          placeholder='اكتب سبب الإبلاغ…'
          className={fieldClass}
        />
      </PopUp>
    </>
  )
}
