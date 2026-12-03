import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useToast } from '@/components/toast'
import { session as apiSession, safeUrl } from './api/client'
import { auth as authApi, me as meApi, profile as profileApi } from './api/endpoints'
import { labels, pick } from './api/normalize'

const Store = createContext(null)

// Older builds kept a local demo database (including plaintext passwords) and a local session
// in browser storage. Remove them once so nothing from the demo mode survives an upgrade.
const LEGACY_LOCAL_KEYS = ['hamzet-wasl-demo-v2', 'hamzet-wasl-demo-v1', 'hamzet-wasl-demo']
const LEGACY_SESSION_KEYS = ['hw-user', 'hw-pending']
function purgeLegacyDemoData() {
  try { LEGACY_LOCAL_KEYS.forEach(k => localStorage.removeItem(k)) } catch { /* storage blocked */ }
  try { LEGACY_SESSION_KEYS.forEach(k => sessionStorage.removeItem(k)) } catch { /* storage blocked */ }
}

// The signed-in account in the field names the screens use
function normalizeMe(s, profile, full) {
  const root = full && typeof full === 'object' ? (full.user && typeof full.user === 'object' ? { ...full, ...full.user } : full) : {}
  const prof = root.profile && typeof root.profile === 'object' ? root.profile : {}
  return {
    user_id: s.userId,
    role: s.role,
    email: s.email || '',
    phone: s.phone || '',
    email_verified: !!s.emailVerified,
    phone_verified: !!s.phoneVerified,
    account_status: s.accountStatus || 'active',
    display_name: pick(profile, 'displayName') || s.displayName || pick(root, 'displayName', 'display_name', 'name') || '',
    city: pick(profile, 'city') ?? pick(root, 'city') ?? pick(prof, 'city') ?? '',
    bio: pick(profile, 'bio') ?? pick(root, 'bio') ?? pick(prof, 'bio') ?? '',
    avatar: safeUrl(pick(profile, 'avatarUrl') ?? pick(root, 'avatarUrl', 'avatar_url', 'avatar') ?? pick(prof, 'avatarUrl')),
    visibility: pick(profile, 'visibility') ?? 'public',
    interests: labels(pick(root, 'interests') ?? pick(prof, 'interests') ?? []),
    skills: labels(pick(root, 'skills') ?? pick(prof, 'skills') ?? []),
    raw: root,
  }
}

// /me and /me/profile are extras: some account types (no linked profile, pending review…) get
// 403 from them. Remember that per account so the app stops asking on every load.
const FORBIDDEN_KEY = 'hw-forbidden-extras'
function forbiddenSet() {
  try { return new Set(JSON.parse(sessionStorage.getItem(FORBIDDEN_KEY) || '[]')) } catch { return new Set() }
}
function markForbidden(key) {
  const set = forbiddenSet()
  set.add(key)
  try { sessionStorage.setItem(FORBIDDEN_KEY, JSON.stringify([...set])) } catch { /* storage blocked */ }
}
async function optionalExtra(name, s, load) {
  const key = `${s?.userId ?? ''}:${s?.role ?? ''}:${s?.accountStatus ?? ''}:${name}`
  if (forbiddenSet().has(key)) return null
  try {
    return await load()
  } catch (err) {
    if (err?.status === 403 || err?.status === 404) markForbidden(key)
    return null
  }
}

async function fetchMe(signal) {
  const s = await authApi.session({ signal })
  const [p, full] = await Promise.all([
    optionalExtra('profile', s, () => profileApi.get({ signal })),
    optionalExtra('me', s, () => meApi.get({ signal })),
  ])
  return normalizeMe(s, p, full)
}

const ALLOWED_STATUSES = new Set(['active', 'pending_approval'])

export function StoreProvider({ children }) {
  const { toast } = useToast()
  const [me, setMe] = useState(null)
  // restoring: a saved session is being resumed; offline: the server could not be reached
  const [authStatus, setAuthStatus] = useState(() => (apiSession.getRefreshToken() ? 'restoring' : 'ready'))
  const [searchQuery, setSearchQuery] = useState('')
  const meRef = useRef(null)
  useEffect(() => { meRef.current = me }, [me])

  useEffect(() => { purgeLegacyDemoData() }, [])

  const restore = useCallback(() => {
    setAuthStatus('restoring')
    fetchMe()
      .then(u => { setMe(u); setAuthStatus('ready') })
      .catch(err => {
        if (err?.status === 0) return setAuthStatus('offline')
        apiSession.clear()
        setMe(null)
        setAuthStatus('ready')
      })
  }, [])

  // Resume a saved session once on load
  useEffect(() => {
    if (authStatus === 'restoring') restore()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Refresh token rejected anywhere in the app: drop the session and send the person to sign in
  useEffect(() => apiSession.onExpired(() => {
    if (!meRef.current) return
    setMe(null)
    toast('انتهت جلستك. سجّل الدخول مرة أخرى', 'info')
  }), [toast])

  // Save the tokens, show the account at once, then load the full profile.
  // Suspended, banned or deleted accounts are refused even if the server handed out tokens.
  const signInApi = async (authResponse, { remember = false } = {}) => {
    if (authResponse?.accountStatus && !ALLOWED_STATUSES.has(authResponse.accountStatus)) {
      apiSession.clear()
      throw new Error('هذا الحساب موقوف ولا يمكن تسجيل الدخول به. تواصل مع إدارة المنصة')
    }
    apiSession.save(authResponse, remember)
    const quick = normalizeMe(authResponse, null, null)
    setMe(quick)
    setAuthStatus('ready')
    try {
      const full = await fetchMe()
      setMe(full)
      return full
    } catch {
      return quick
    }
  }

  const refreshMe = async () => {
    if (!meRef.current) return null
    const full = await fetchMe()
    setMe(full)
    return full
  }

  // Apply a change the server already accepted, without another round trip
  const patchMe = patch => setMe(u => (u ? { ...u, ...patch } : u))

  const signOut = () => {
    // Read both tokens before clear(): the request is sent after the session is gone
    const rt = apiSession.getRefreshToken()
    const at = apiSession.getAccessToken()
    if (rt && at) authApi.logout(rt, at).catch(() => {})
    apiSession.clear()
    try { sessionStorage.removeItem('hw-pending-api') } catch { /* storage blocked */ }
    setMe(null)
    setAuthStatus('ready')
  }

  return (
    <Store.Provider value={{ me, authStatus, searchQuery, setSearchQuery, signInApi, signOut, refreshMe, patchMe, retryRestore: restore }}>
      {children}
    </Store.Provider>
  )
}

export const useStore = () => useContext(Store)
