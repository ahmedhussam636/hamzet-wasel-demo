import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Accessibility, Volume2, VolumeX, X } from 'lucide-react'
import { Stepper, Toggle } from '@/components/kit'
import { resolvePreset } from './match.js'
import { cn } from '@/lib/utils'

const A11y = createContext(null)
const KEY = 'hw-a11y-v2'
const DEFAULT_PREFS = {
  need_types: [],
  screenReader: true,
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
    try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(KEY)) } } catch { return DEFAULT_PREFS }
  })
  const [open, setOpen] = useState(false)
  const lastSpoken = useRef('')

  const resolved = resolvePreset(prefs.need_types, prefs.manual_overrides)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(prefs))
    const root = document.documentElement
    root.style.fontSize = `${resolved.fontSize}px`
    root.classList.toggle('hc', !!resolved.highContrast)
    root.classList.toggle('rm', !!resolved.reducedMotion)
    root.classList.toggle('lt', !!resolved.largeTargets)
  }, [prefs, resolved.fontSize, resolved.highContrast, resolved.reducedMotion, resolved.largeTargets])

  // Global built-in screen reader listener (ON by default, can be closed with one click)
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
  const resetA11y = () => setPrefs(DEFAULT_PREFS)

  return (
    <A11y.Provider value={{ prefs, resolved, setNeeds, setManual, toggleScreenReader, resetA11y, speak: speakText }}>
      {children}

      {/* Floating Accessibility Dock (positioned above mobile bottom bar) */}
      <div className='fixed bottom-20 start-4 z-50 flex flex-col items-start gap-2 md:bottom-5 md:start-5'>
        {open && (
          <div className='w-72 rounded-2xl border border-line bg-white p-4 shadow-xl' role='dialog' aria-label='أدوات الإتاحة العامة'>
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
                format={v => `${v}px`}
                onChange={v => setManual({ fontSize: v })}
              />
              <Toggle id='a11y-hc' label='تباين عالٍ' checked={!!resolved.highContrast} onChange={v => setManual({ highContrast: v })} />
              <Toggle id='a11y-lt' label='أهداف لمس كبيرة' checked={!!resolved.largeTargets} onChange={v => setManual({ largeTargets: v })} />
              <Toggle id='a11y-rm' label='تقليل الحركة' checked={!!resolved.reducedMotion} onChange={v => setManual({ reducedMotion: v })} />
            </div>
          </div>
        )}

        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={() => setOpen(o => !o)}
            aria-expanded={open}
            aria-label='إعدادات الإتاحة'
            className='flex h-11 items-center gap-2 rounded-full bg-primary px-4 text-[14px] font-medium text-white shadow-lg transition-transform hover:bg-primary/90 active:scale-95'
          >
            <Accessibility className='size-5' />
            <span className='hidden sm:inline'>الإتاحة</span>
          </button>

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
        </div>
      </div>
    </A11y.Provider>
  )
}

export const useA11y = () => useContext(A11y)
