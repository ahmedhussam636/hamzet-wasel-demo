import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { Accessibility, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import { Stepper, Toggle } from '@/components/kit'
import { resolvePreset } from './match.js'
import { cn } from '@/lib/utils'

const A11y = createContext(null)
const KEY = 'hw-a11y-v3'
const DEFAULT_PREFS = {
  need_types: [],
  screenReader: false,
  fontSize: 16,
  highContrast: false,
  reducedMotion: false,
  largeTargets: false,
  captionsFirst: false,
  manual_overrides: {},
}

export { resolvePreset }

export function speakText(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return false
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'ar-EG'
  u.rate = 1
  window.speechSynthesis.speak(u)
  return true
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
  }
}

function getReadableLabel(el) {
  if (!el) return ''
  const target = el.closest('button, a, input, select, textarea, [role="button"], h1, h2') || el
  return (
    target.getAttribute('aria-label')
    || target.getAttribute('alt')
    || target.getAttribute('placeholder')
    || target.textContent?.trim().slice(0, 120)
    || ''
  )
}

export function AccessibilityProvider({ children }) {
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY))
      return saved && typeof saved === 'object' ? { ...DEFAULT_PREFS, ...saved, need_types: [] } : DEFAULT_PREFS
    } catch { return DEFAULT_PREFS }
  })
  const [open, setOpen] = useState(false)
  // Inside the signed-in app the top bar carries its own screen reader toggle
  const [inApp, setInApp] = useState(() => !/^#\/(login|register|verify)?$/.test(window.location.hash || '#/'))
  useEffect(() => {
    const sync = () => setInApp(!/^#\/(login|register|verify)?$/.test(window.location.hash || '#/'))
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const lastSpoken = useRef('')

  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const resolved = resolvePreset(prefs.need_types, prefs.manual_overrides)

  useEffect(() => {
    // Disability types are sensitive: only the resulting display settings are kept on the device
    const stored = { ...prefs, need_types: [], manual_overrides: resolvePreset(prefs.need_types, prefs.manual_overrides) }
    try { localStorage.setItem(KEY, JSON.stringify(stored)) } catch { /* storage full or blocked */ }
    const root = document.documentElement
    // The design uses fixed pixel sizes, so text size is applied by scaling the whole app
    const app = document.getElementById('root')
    if (app) app.style.zoom = resolved.fontSize === 16 ? '' : String(resolved.fontSize / 16)
    root.classList.toggle('hc', !!resolved.highContrast)
    root.classList.toggle('rm', !!resolved.reducedMotion)
    root.classList.toggle('lt', !!resolved.largeTargets)
  }, [prefs, resolved.fontSize, resolved.highContrast, resolved.reducedMotion, resolved.largeTargets])

  // Built-in screen reader listener (off by default, one click to turn on)
  useEffect(() => {
    if (!prefs.screenReader) {
      stopSpeaking()
      return
    }
    const handleSpeak = e => {
      const label = getReadableLabel(e.target)
      if (!label || (e.type === 'focusin' && label === lastSpoken.current)) return
      lastSpoken.current = label
      speakText(label)
    }
    document.addEventListener('focusin', handleSpeak)
    document.addEventListener('click', handleSpeak)
    return () => {
      document.removeEventListener('focusin', handleSpeak)
      document.removeEventListener('click', handleSpeak)
    }
  }, [prefs.screenReader])

  const setNeeds = need_types => setPrefs(p => ({ ...p, need_types }))
  const setManual = patch => setPrefs(p => ({ ...p, manual_overrides: { ...p.manual_overrides, ...patch } }))
  const toggleScreenReader = () => setPrefs(p => {
    const next = !p.screenReader
    if (!next) stopSpeaking()
    else speakText('تم تشغيل قارئ الشاشة')
    return { ...p, screenReader: next }
  })
  // Drop manual changes only; the display that follows from the person's needs stays
  const resetA11y = () => setPrefs(p => ({ ...p, manual_overrides: {} }))

  return (
    <A11y.Provider value={{ prefs, resolved, setNeeds, setManual, toggleScreenReader, resetA11y, speak: speakText }}>
      <MotionConfig reducedMotion={resolved.reducedMotion ? 'always' : 'user'}>
        {children}
      </MotionConfig>

      {/* Floating Accessibility Dock (positioned above mobile bottom bar) */}
      <div className='fixed bottom-20 start-4 z-50 flex flex-col items-start gap-2 md:bottom-5 md:start-5'>
        {open && (
          <div className='w-72 rounded-2xl border border-line bg-white p-4 shadow-[0_8px_24px_rgba(23,43,44,0.08)]' role='dialog' aria-label='أدوات الإتاحة العامة'>
            <div className='mb-3 flex items-center justify-between'>
              <span className='text-[15px] font-medium'>أدوات الإتاحة</span>
              <button type='button' onClick={() => setOpen(false)} aria-label='إغلاق قائمة الإتاحة' className='rounded-lg p-1 hover:bg-warm'>
                <X className='size-4' />
              </button>
            </div>
            <div className='grid gap-3.5 text-[14px]'>
              <div className='rounded-xl border border-[#172B2C]/12 bg-[#F5E8DF4D] p-3'>
                <Toggle id='a11y-sr' label='قارئ الشاشة التلقائي' checked={prefs.screenReader} onChange={toggleScreenReader} />
              </div>
              <Stepper
                label='حجم الخط'
                value={resolved.fontSize}
                min={14}
                max={22}
                step={2}
                format={v => `${Math.round((v / 16) * 100)}٪`}
                onChange={v => setManual({ fontSize: v })}
              />
              <Toggle id='a11y-hc' label='تباين عالٍ' checked={!!resolved.highContrast} onChange={v => setManual({ highContrast: v })} />
              <Toggle id='a11y-lt' label='أهداف لمس كبيرة' checked={!!resolved.largeTargets} onChange={v => setManual({ largeTargets: v })} />
              <Toggle id='a11y-rm' label='تقليل الحركة' checked={!!resolved.reducedMotion} onChange={v => setManual({ reducedMotion: v })} />
              <button
                type='button'
                onClick={() => { resetA11y(); speakText('تمت استعادة الإعدادات الافتراضية') }}
                className='mt-1 flex min-h-10 items-center justify-center gap-2 rounded-lg border border-[#172B2C]/16 text-[14px] font-medium text-[#174B4E] transition-colors hover:bg-[#E3EFEF]/60'
              >
                <RotateCcw className='size-4' aria-hidden='true' />
                استعادة الإعدادات الافتراضية
              </button>
            </div>
          </div>
        )}

        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            aria-label='إعدادات الإتاحة'
            className='flex h-11 items-center gap-2 rounded-full bg-[#C8401A] px-4 text-[14px] font-medium text-white shadow-[0_4px_12px_rgba(23,43,44,0.16)] transition-[transform,background-color] hover:bg-[#A93514] active:scale-[0.97]'
          >
            <Accessibility className='size-5' aria-hidden='true' />
            <span className='hidden sm:inline'>الإتاحة</span>
          </button>

          {!inApp && (
          <button
            type='button'
            onClick={toggleScreenReader}
            aria-pressed={prefs.screenReader}
            aria-label={prefs.screenReader ? 'إغلاق قارئ الشاشة' : 'تشغيل قارئ الشاشة'}
            className={cn(
              'flex h-11 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium shadow-md transition-colors',
              prefs.screenReader ? 'border-primary/30 bg-white text-primary hover:bg-warm' : 'border-line bg-warm text-muted-foreground hover:bg-white',
            )}
          >
            {prefs.screenReader ? <Volume2 className='size-4' /> : <VolumeX className='size-4' />}
            <span>{prefs.screenReader ? 'إغلاق قارئ الشاشة' : 'تشغيل قارئ الشاشة'}</span>
          </button>
          )}
        </div>
      </div>
    </A11y.Provider>
  )
}

export const useA11y = () => useContext(A11y)
