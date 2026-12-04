// Axios HTTP client for the Hamzet Wasl backend.
// - Unwraps the { success, data, error, traceId } envelope
// - Normalizes every failure into ApiError with an Arabic message
// - Keeps the access token in memory only; the refresh token lives in sessionStorage
//   (or localStorage when the person ticks "keep me signed in")
// - Refreshes the access token once on 401 (single flight) and retries the request

import axios from 'axios'

// In development the Vite proxy forwards /api to VITE_API_PROXY_TARGET, so CORS never blocks local work.
// On Vercel, vercel.json rewrites /api/* same-origin to the backend so CORS never blocks production either.
export const API_BASE = String(
  import.meta.env.DEV
    ? (import.meta.env.VITE_DEV_API_BASE_URL || '/api/v1')
    : (import.meta.env.VITE_VERCEL_PROXY === '1'
      ? '/api/v1'
      : (import.meta.env.VITE_API_BASE_URL || '/api/v1')),
).replace(/\/+$/, '')

// Tokens are only ever sent over HTTPS (or to the same origin / localhost while developing)
if (!import.meta.env.DEV && /^http:\/\//i.test(API_BASE) && !/^http:\/\/(localhost|127\.0\.0\.1)/i.test(API_BASE)) {
  throw new Error('VITE_API_BASE_URL must use https')
}

const API_ORIGIN = (() => {
  try { return new URL(API_BASE, window.location.href).origin } catch { return window.location.origin }
})()

const REFRESH_KEY = import.meta.env.VITE_REFRESH_STORAGE_KEY || 'hw-rt'
const DEFAULT_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT_MS) || 60000 // the free Render instance can take ~50s to wake up

const STATUS_MESSAGES = {
  400: 'بيانات الطلب غير صحيحة. راجع الحقول ثم أعد المحاولة',
  401: 'انتهت جلستك. سجّل الدخول مرة أخرى',
  403: 'ليست لديك صلاحية لتنفيذ هذا الإجراء',
  404: 'العنصر المطلوب غير موجود أو حُذف',
  409: 'تم تنفيذ هذا الإجراء من قبل، أو أنه يتعارض مع الحالة الحالية',
  413: 'حجم الملف أكبر من المسموح',
  415: 'نوع الملف غير مدعوم',
  422: 'لا يمكن إتمام الطلب بهذه البيانات',
  429: 'محاولات كثيرة خلال وقت قصير. انتظر دقيقة ثم أعد المحاولة',
}
const NETWORK_MESSAGE = 'تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت ثم حاول مرة أخرى'
const TIMEOUT_MESSAGE = 'استغرق الخادم وقتاً طويلاً في الرد، وقد يكون في وضع الاستعداد. انتظر قليلاً ثم أعد المحاولة'
const SERVER_MESSAGE = 'حدث خطأ في الخادم. حاول مرة أخرى بعد قليل'

export class ApiError extends Error {
  constructor({ status = 0, code = 'UNKNOWN', message, fields = null, details = null, traceId = null, aborted = false }) {
    super(message || STATUS_MESSAGES[status] || (status >= 500 ? SERVER_MESSAGE : 'حدث خطأ غير متوقع'))
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
    this.details = details
    this.traceId = traceId
    this.aborted = aborted
  }

  static fromResponse(status, json) {
    const e = (json && typeof json === 'object' && json.error && typeof json.error === 'object') ? json.error : {}
    // ASP.NET model-binding failures come back as ProblemDetails { title, errors }
    const fields = e.fields || (json && typeof json.errors === 'object' ? json.errors : null)
    const serverMessage = typeof e.message === 'string' && e.message.trim() ? e.message.trim() : null
    return new ApiError({
      status,
      code: e.code || (json && json.code) || (status === 401 ? 'UNAUTHORIZED' : status === 403 ? 'FORBIDDEN' : status === 404 ? 'NOT_FOUND' : `HTTP_${status}`),
      message: serverMessage || STATUS_MESSAGES[status] || (status >= 500 ? SERVER_MESSAGE : undefined),
      fields: fields && typeof fields === 'object' ? fields : null,
      details: e.details ?? (json && json.details) ?? null,
      traceId: (json && json.traceId) || null,
    })
  }
}

// ---- token storage -------------------------------------------------------

let accessToken = null
let accessExpiresAt = 0
const expiredListeners = new Set()

function read(store, key) { try { return store.getItem(key) } catch { return null } }
function write(store, key, value) { try { store.setItem(key, value) } catch { /* storage blocked */ } }
function remove(store, key) { try { store.removeItem(key) } catch { /* storage blocked */ } }

export const session = {
  getRefreshToken: () => read(sessionStorage, REFRESH_KEY) || read(localStorage, REFRESH_KEY),
  isRemembered: () => !!read(localStorage, REFRESH_KEY),
  hasAccessToken: () => !!accessToken,
  // Only for calls that must outlive clear(), such as logout
  getAccessToken: () => (accessToken && Date.now() < accessExpiresAt ? accessToken : null),
  save(auth, remember = false) {
    if (!auth || typeof auth.accessToken !== 'string' || !auth.accessToken) throw new ApiError({ code: 'BAD_AUTH_RESPONSE', message: 'استجابة تسجيل الدخول غير مكتملة. حاول مرة أخرى' })
    accessToken = auth.accessToken
    const exp = Date.parse(auth.accessTokenExpiresAt)
    accessExpiresAt = Number.isFinite(exp) ? exp : Date.now() + 10 * 60 * 1000
    remove(sessionStorage, REFRESH_KEY)
    remove(localStorage, REFRESH_KEY)
    if (auth.refreshToken) write(remember ? localStorage : sessionStorage, REFRESH_KEY, auth.refreshToken)
  },
  clear() {
    accessToken = null
    accessExpiresAt = 0
    remove(sessionStorage, REFRESH_KEY)
    remove(localStorage, REFRESH_KEY)
  },
  onExpired(fn) {
    expiredListeners.add(fn)
    return () => expiredListeners.delete(fn)
  },
}

function notifyExpired() {
  expiredListeners.forEach(fn => { try { fn() } catch { /* listener failed */ } })
}

// ---- URLs ----------------------------------------------------------------

// Only http(s), blob and inline images are ever rendered; server-relative paths resolve against the API host
export function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const v = value.trim()
  if (/^data:image\/(png|jpe?g|gif|webp);base64,/i.test(v) || v.startsWith('blob:')) return v
  try {
    const u = new URL(v, `${API_ORIGIN}/`)
    if (u.username || u.password) return null
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null
  } catch {
    return null
  }
}

function cleanParams(query) {
  if (!query || typeof query !== 'object') return undefined
  const params = new URLSearchParams()
  Object.entries(query).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    if (Array.isArray(v)) v.forEach(x => params.append(k, String(x)))
    else params.append(k, String(v))
  })
  return params
}

// ---- Axios instance & interceptors ---------------------------------------

export const apiClient = axios.create({
  baseURL: API_BASE,
  timeout: DEFAULT_TIMEOUT,
  withCredentials: false,
  headers: { Accept: 'application/json' },
})

function unwrapData(data) {
  if (data && typeof data === 'object' && 'success' in data && 'data' in data) return data.data
  return data ?? null
}

function toApiError(err) {
  if (err instanceof ApiError) return err
  if (axios.isCancel(err) || err?.code === 'ERR_CANCELED') {
    return new ApiError({ status: 0, code: 'ABORTED', message: 'أُلغي الطلب', aborted: true })
  }
  if (err?.code === 'ECONNABORTED' || err?.code === 'ETIMEDOUT') {
    return new ApiError({ status: 0, code: 'TIMEOUT', message: TIMEOUT_MESSAGE })
  }
  if (err?.response) {
    return ApiError.fromResponse(err.response.status, err.response.data)
  }
  return new ApiError({ status: 0, code: 'NETWORK', message: NETWORK_MESSAGE })
}

let refreshing = null

// Refresh tokens rotate on every use, so two tabs refreshing with the same token at once
// would make the second one fail with 401 and log everybody out. A cross-tab lock makes
// the tabs take turns, and each reads the newest token only after it holds the lock.
function withRefreshLock(fn) {
  try {
    if (typeof navigator !== 'undefined' && navigator.locks?.request) return navigator.locks.request(`${REFRESH_KEY}-refresh`, fn)
  } catch { /* locks unavailable */ }
  return fn()
}

async function doRefresh() {
  const refreshToken = session.getRefreshToken()
  if (!refreshToken) throw new ApiError({ status: 401, code: 'NO_SESSION' })
  const remember = session.isRemembered()
  try {
    const res = await axios.post(`${API_BASE}/auth/refresh`, { refreshToken }, {
      timeout: DEFAULT_TIMEOUT,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    })
    const json = res.data
    if (json && typeof json === 'object' && json.success === false) throw ApiError.fromResponse(res.status, json)
    const auth = unwrapData(json)
    session.save(auth, remember)
    return auth
  } catch (rawErr) {
    const err = toApiError(rawErr)
    // Offline or server asleep: keep the refresh token so the session can resume later.
    // Only drop the session if the rejected token is still the stored one; another tab may
    // already have replaced it with a fresh, valid token.
    if (err.status >= 400 && err.status < 500 && session.getRefreshToken() === refreshToken) {
      session.clear()
      notifyExpired()
    }
    throw err
  }
}

export function refreshSession() {
  if (refreshing) return refreshing
  if (!session.getRefreshToken()) return Promise.reject(new ApiError({ status: 401, code: 'NO_SESSION' }))
  refreshing = Promise.resolve(withRefreshLock(doRefresh)).finally(() => { refreshing = null })
  return refreshing
}

// Another tab signed out or its refresh was rejected: forget the in-memory access token too
if (typeof window !== 'undefined') {
  window.addEventListener('storage', e => {
    if (e.key === REFRESH_KEY && !e.newValue && accessToken && !session.getRefreshToken()) {
      accessToken = null
      accessExpiresAt = 0
      notifyExpired()
    }
  })
}

// Request interceptor: proactively refresh expiring tokens & attach Bearer header
apiClient.interceptors.request.use(async config => {
  const needsAuth = config._auth !== false
  if (needsAuth && session.getRefreshToken() && (!accessToken || Date.now() > accessExpiresAt - 30000)) {
    await refreshSession()
  }
  if (needsAuth && accessToken) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

// Response interceptor: unwrap envelope & handle 401 single-flight retry
apiClient.interceptors.response.use(
  res => {
    const json = res.data
    if (json && typeof json === 'object' && json.success === false) {
      return Promise.reject(ApiError.fromResponse(res.status, json))
    }
    return unwrapData(json)
  },
  async rawErr => {
    const config = rawErr?.config
    const status = rawErr?.response?.status
    if (status === 401 && config && config._auth !== false && config._retry !== false && !config._retried) {
      config._retried = true
      if (session.getRefreshToken()) {
        await refreshSession()
        config.headers = config.headers || {}
        if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
        return apiClient(config)
      }
      if (accessToken) {
        session.clear()
        notifyExpired()
      }
    }
    return Promise.reject(toApiError(rawErr))
  },
)

export function request(method, path, { body, query, form, auth = true, retry = true, signal, timeout = DEFAULT_TIMEOUT, headers: extraHeaders } = {}) {
  const url = path.startsWith('/') ? path : `/${path}`
  const headers = { ...extraHeaders }
  let data
  if (form) {
    data = form
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    data = body
  }
  return apiClient.request({
    method,
    url,
    params: cleanParams(query),
    data,
    headers,
    signal,
    timeout,
    _auth: auth,
    _retry: retry,
  })
}

export const http = {
  get: (path, opts) => request('GET', path, opts),
  post: (path, body, opts) => request('POST', path, { ...opts, body }),
  put: (path, body, opts) => request('PUT', path, { ...opts, body }),
  patch: (path, body, opts) => request('PATCH', path, { ...opts, body }),
  del: (path, opts) => request('DELETE', path, opts),
  upload: (method, path, fields, opts) => {
    const MAX_UPLOAD_BYTES = 50 * 1024 * 1024 // 50 MB client-side guard
    const form = new FormData()
    Object.entries(fields).forEach(([k, v]) => {
      if (v === undefined || v === null) return
      if (v instanceof Blob && v.size > MAX_UPLOAD_BYTES) {
        throw new ApiError({ status: 413, code: 'FILE_TOO_LARGE', message: STATUS_MESSAGES[413] })
      }
      if (v instanceof File) form.append(k, v, v.name)
      else if (v instanceof Blob) form.append(k, v, `${k}.bin`)
      else form.append(k, String(v))
    })
    return request(method, path, { timeout: 120000, ...opts, form })
  },
}

// ---- error helpers -------------------------------------------------------

// One readable sentence for a toast or an inline alert
export function errorMessage(err) {
  if (!err) return ''
  if (err instanceof ApiError) {
    if (err.fields && typeof err.fields === 'object') {
      const msgs = [...new Set(Object.values(err.fields).flat().filter(m => typeof m === 'string' && m.trim()))]
      if (msgs.length) return msgs.slice(0, 3).join('، ')
    }
    return err.message
  }
  if (typeof err === 'string') return err
  return 'حدث خطأ غير متوقع. حاول مرة أخرى'
}

// Field-level messages keyed in lower case, so "confirmPassword" and "confirm_password" both resolve
export function fieldErrors(err) {
  const out = {}
  if (!(err instanceof ApiError) || !err.fields) return out
  Object.entries(err.fields).forEach(([k, v]) => {
    const key = k.replace(/[_.\s]/g, '').toLowerCase()
    const list = Array.isArray(v) ? v : [v]
    out[key] = list.filter(Boolean).join('، ')
  })
  return out
}

export const isApiError = err => err instanceof ApiError
