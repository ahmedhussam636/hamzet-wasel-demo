import { useEffect, useRef, useState } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { UserPostCard } from './user-post-card'

// Continuous single-page posts feed (no pagination buttons).
// Renders optimistic uploading posts at the top, supports hide/block from the 3-dots menu,
// and triggers onLoadMore via IntersectionObserver only when the user scrolls near the end.
export function PostList({
  posts = [],
  pendingPosts = [],
  loading = false,
  loadingMore = false,
  hasMore = false,
  onLoadMore,
  search = '',
}) {
  const [hiddenIds, setHiddenIds] = useState(() => new Set())
  const [blockedAuthors, setBlockedAuthors] = useState(() => new Set())
  const sentinelRef = useRef(null)

  useEffect(() => {
    if (!hasMore || loadingMore || !onLoadMore || !sentinelRef.current) return undefined
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) onLoadMore()
      },
      { rootMargin: '300px' },
    )
    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, onLoadMore])

  const q = search.trim()
  const visible = posts.filter(p => {
    if (hiddenIds.has(p.id)) return false
    if (p.authorId && blockedAuthors.has(String(p.authorId))) return false
    if (q && !p.body.includes(q)) return false
    return true
  })

  if (!loading && pendingPosts.length === 0 && visible.length === 0) return null

  return (
    <div className='grid gap-4'>
      <ul className='grid gap-4' aria-label='منشورات الأعضاء'>
        {pendingPosts.map(p => (
          <li key={p.id}>
            <UserPostCard post={p} />
          </li>
        ))}
        {visible.map(p => (
          <li key={p.id}>
            <UserPostCard
              post={p}
              onHidePost={id => setHiddenIds(prev => new Set(prev).add(id))}
              onBlockAuthor={aid => { if (aid) setBlockedAuthors(prev => new Set(prev).add(String(aid))) }}
            />
          </li>
        ))}
      </ul>

      {(loading || loadingMore) && (
        <div role='status' className='flex items-center justify-center gap-2 py-3 text-[14px] text-[#595959]'>
          <Spinner className='text-[#174B4E]' aria-hidden='true' />
          <span>جارٍ تحميل المنشورات…</span>
        </div>
      )}

      {hasMore && !loadingMore && <div ref={sentinelRef} className='h-2' aria-hidden='true' />}
    </div>
  )
}
