import { useMemo } from 'react'
import {
  AnchoredToastProvider,
  ToastProvider as BaseToastProvider,
  anchoredToastManager,
  toastManager,
} from '@/components/ui/toast'

// App-wide providers: coss stacked toasts + anchored toasts (tooltip-like, next to a control)
export function ToastProvider({ children, position = 'bottom-left', timeout = 4000 }) {
  return (
    <BaseToastProvider position={position} timeout={timeout}>
      <AnchoredToastProvider>{children}</AnchoredToastProvider>
    </BaseToastProvider>
  )
}

// toast(message, tone?, options?)  tone: success | error | info | warning | loading
//   options.id        → upsert: a toast with the same id is updated in place instead of stacking
//   options.description, options.actionProps ({ children, onClick }), options.timeout
// toast(objectOptions) passes straight to toastManager.add
function show(message, tone = 'success', options = {}) {
  if (typeof message === 'object' && message !== null && !(message instanceof Error)) {
    return toastManager.add(message)
  }
  const { id, ...rest } = options
  const payload = { title: String(message ?? ''), type: tone, ...rest }
  if (id) {
    // Base UI add() with an existing id updates it in place and bumps updateKey (re-notify pulse)
    return toastManager.add({ id, ...payload })
  }
  return toastManager.add(payload)
}

// toast.promise(promise, { loading, success, error }) — one toast that moves loading → success/error
function promise(p, { loading = 'جارٍ التنفيذ…', success = 'تم بنجاح', error = 'حدث خطأ، حاول مرة أخرى' } = {}) {
  const asOptions = (v, type) => (data) => {
    const value = typeof v === 'function' ? v(data) : v
    return typeof value === 'object' && value !== null ? { type, ...value } : { title: value, type }
  }
  return toastManager.promise(p, {
    loading: { title: loading, type: 'loading' },
    success: asOptions(success, 'success'),
    error: asOptions(error, 'error'),
  })
}

// Small tooltip-style confirmation anchored to the control that triggered it (e.g. "تم النسخ")
function anchored(anchor, title, { tooltip = true, type, id } = {}) {
  if (!anchor) return show(title, type || 'success', id ? { id } : {})
  return anchoredToastManager.add({
    id,
    title,
    type,
    positionerProps: { anchor },
    data: { tooltipStyle: tooltip },
  })
}

// Copy text and confirm next to the button; falls back to a stacked toast on failure
async function copy(text, anchor, { success = 'تم النسخ', failure = 'تعذر النسخ، انسخ النص يدوياً' } = {}) {
  try {
    await navigator.clipboard.writeText(text)
    anchored(anchor, success, { id: 'copy-feedback' })
    return true
  } catch {
    show(failure, 'error', { id: 'copy-failed' })
    return false
  }
}

export function useToast() {
  return useMemo(() => {
    const toast = (message, tone, options) => show(message, tone, options)
    toast.promise = promise
    toast.anchored = anchored
    toast.copy = copy
    toast.dismiss = id => toastManager.close(id)
    return { toast, promise, anchored, copy, toastManager, anchoredToastManager }
  }, [])
}

export { toastManager, anchoredToastManager }
