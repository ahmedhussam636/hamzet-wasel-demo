import { useState } from 'react'
import { social as socialApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { PostItem } from './post-item'

// Renders postView() items. Follow state is kept for this session only: the timeline DTO
// does not say whether the caller already follows an author.
export function PostList({ posts, onPatch, onRemove, onReport }) {
  const { run, isPending } = useAction()
  const [followed, setFollowed] = useState(() => new Set())

  const follow = async authorId => {
    if (!authorId || followed.has(authorId) || isPending(authorId)) return
    const res = await run(authorId, () => socialApi.followUser(authorId), { success: 'تمت متابعة المستخدم' })
    if (res.ok) setFollowed(prev => new Set(prev).add(authorId))
  }

  return (
    <ul className='grid gap-4'>
      {posts.map(post => (
        <li key={post.id}>
          <PostItem
            post={post}
            followed={followed.has(post.authorId)}
            followBusy={isPending(post.authorId)}
            onFollow={follow}
            onPatch={onPatch}
            onRemove={onRemove}
            onReport={onReport}
          />
        </li>
      ))}
    </ul>
  )
}
