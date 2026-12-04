import { useEffect, useState } from 'react'
import { Flag, Trash2, UserCheck, UserPlus } from 'lucide-react'
import { Activity } from '@/components/ui/activity-with-number-flow'
import { PostCard } from '@/components/ui/post-card'
import { social as socialApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { prettyDateTime } from '@/lib/api/normalize'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { CommentsSection } from './comments-section'

// One timeline post. Likes and reposts update optimistically and roll back on failure.
// post is a postView(); onPatch(id, fields) updates it in the list; onRemove(id) drops it.
export function PostItem({ post, followed, followBusy, onFollow, onPatch, onRemove, onReport }) {
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [commentsOpen, setCommentsOpen] = useState(false)
  const inputId = `cm-input-${post.id}`

  useEffect(() => {
    if (commentsOpen) document.getElementById(inputId)?.focus()
  }, [commentsOpen, inputId])

  const toggleLike = async () => {
    if (isPending('react')) return
    const prev = { liked: post.liked, likes: post.likes }
    onPatch(post.id, { liked: !prev.liked, likes: Math.max(0, prev.likes + (prev.liked ? -1 : 1)) })
    const res = await run('react', () => (prev.liked ? socialApi.unreact(post.id) : socialApi.react(post.id, 'like')))
    if (!res.ok) onPatch(post.id, prev)
  }

  const toggleRepost = async () => {
    if (isPending('repost')) return
    const prev = { reposted: post.reposted, reposts: post.reposts }
    onPatch(post.id, { reposted: !prev.reposted, reposts: Math.max(0, prev.reposts + (prev.reposted ? -1 : 1)) })
    const res = await run(
      'repost',
      () => (prev.reposted ? socialApi.unrepost(post.id) : socialApi.repost(post.id, null)),
      { success: prev.reposted ? 'أُلغيت إعادة النشر' : 'تمت إعادة النشر' },
    )
    if (!res.ok) onPatch(post.id, prev)
  }

  const remove = async () => {
    if (isPending('delete')) return
    const res = await run('delete', () => socialApi.hidePost(post.id), { success: 'تم حذف المنشور' })
    if (res.ok) onRemove(post.id)
  }

  const share = e => {
    toast.copy(post.body, e?.currentTarget || null, { success: 'تم نسخ نص المنشور للمشاركة' })
  }

  const headerAction = (
    <>
      {!post.isMine && post.authorId && (
        <Button type='button' size='sm' variant='ghost' disabled={followBusy || followed} onClick={() => onFollow(post.authorId)}>
          {followed ? <UserCheck className='size-4' aria-hidden='true' /> : <UserPlus className='size-4' aria-hidden='true' />}
          {followed ? 'تتابعه' : 'متابعة'}
        </Button>
      )}
      {post.isMine ? (
        <ConfirmDialog
          trigger={
            <Button type='button' size='icon' variant='ghost' aria-label='حذف المنشور' className='text-[#D93E39]' disabled={isPending('delete')}>
              <Trash2 className='size-4' aria-hidden='true' />
            </Button>
          }
          title='حذف المنشور؟'
          description='سيختفي المنشور من المجتمع ولن يظهر للأعضاء.'
          confirmLabel='حذف'
          pendingLabel='جارٍ الحذف…'
          onConfirm={remove}
        />
      ) : (
        <Button type='button' size='icon' variant='ghost' aria-label='إبلاغ عن المنشور' onClick={() => onReport({ kind: 'post', id: post.id })}>
          <Flag className='size-4' aria-hidden='true' />
        </Button>
      )}
    </>
  )

  const subtitle = [post.communityName, post.createdAt ? prettyDateTime(post.createdAt) : ''].filter(Boolean).join(' · ')

  return (
    <PostCard
      authorId={post.authorId}
      authorName={post.authorName}
      subtitle={subtitle || undefined}
      headerAction={headerAction}
      body={post.body}
      imageUrl={post.imageUrl}
      imageAlt={post.imageAlt}
      videoUrl={post.videoUrl}
      transcript={post.transcript}
      modalChildren={false}
      footer={
        <div className='border-t border-[#172B2C]/10 pt-2'>
          <Activity
            likes={post.likes}
            comments={post.commentsCount}
            reposts={post.reposts}
            liked={post.liked}
            reposted={post.reposted}
            commentsOpen={commentsOpen}
            disabled={isPending('react') || isPending('repost')}
            onLike={toggleLike}
            onComment={() => setCommentsOpen(o => !o)}
            onRepost={toggleRepost}
            onShare={share}
          />
        </div>
      }
    >
      {commentsOpen && (
        <CommentsSection
          postId={post.id}
          inputId={inputId}
          onAdded={() => onPatch(post.id, { commentsCount: post.commentsCount + 1 })}
          onReport={onReport}
        />
      )}
    </PostCard>
  )
}
