import { useEffect, useState } from 'react'
import { safeUrl } from '@/lib/api/client'
import { social as socialApi } from '@/lib/api/endpoints'
import { pick } from '@/lib/api/normalize'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

// Posts and comments only carry authorId + authorName, so the picture comes from
// GET /social/users/{id} (avatarUrl, or the organization logo). Each author is looked up
// once per page load; concurrent cards share the same request.
const cache = new Map() // userId -> Promise<string|null>

function loadAvatar(userId) {
  if (!cache.has(userId)) {
    const p = socialApi.user(userId)
      .then(u => safeUrl(pick(u, 'avatarUrl', 'avatar_url') || pick(u?.organization, 'logoUrl', 'logo_url')) || null)
      .catch(() => null)
    cache.set(userId, p)
  }
  return cache.get(userId)
}

// Call after the signed-in person changes their own picture
export function forgetAvatar(userId) {
  if (userId) cache.delete(String(userId))
}

export function useUserAvatar(userId, src) {
  const { me } = useStore() || {}
  const id = userId ? String(userId) : ''
  const isMe = !!id && String(me?.user_id ?? '') === id
  const direct = src || (isMe ? me?.avatar : null) || null
  const [fetched, setFetched] = useState({ id: '', url: null })

  useEffect(() => {
    if (direct || !id) return undefined
    let alive = true
    loadAvatar(id).then(url => { if (alive) setFetched({ id, url }) })
    return () => { alive = false }
  }, [id, direct])

  return direct || (fetched.id === id ? fetched.url : null)
}

// Profile picture with the first letter of the name as the fallback (decorative: the name is
// always printed next to it). Pass userId to look the picture up, or src when it is known.
export function UserAvatar({ userId, src, name, className }) {
  const url = useUserAvatar(userId, src)
  const [failed, setFailed] = useState(null)
  const base = 'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E3EFEF] text-[15px] font-semibold text-[#174B4E]'

  if (url && failed !== url) {
    return (
      <img
        src={url}
        alt=''
        aria-hidden='true'
        loading='lazy'
        decoding='async'
        referrerPolicy='no-referrer'
        onError={() => setFailed(url)}
        className={cn(base, 'object-cover', className)}
      />
    )
  }
  return (
    <span aria-hidden='true' className={cn(base, className)}>
      {(name || '؟').trim().slice(0, 1) || '؟'}
    </span>
  )
}
