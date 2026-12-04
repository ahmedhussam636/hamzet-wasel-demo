import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { Accessibility, RotateCcw, Volume2, VolumeX, X } from 'lucide-react'
import { Stepper, Toggle } from '@/components/kit'
import { Popover, PopoverPopup, PopoverTrigger } from '@/components/ui/popover'
import { resolvePreset } from './match.js'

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
  const lastSpoken = useRef('')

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

    </A11y.Provider>
  )
}

function AccessibilityControls({ prefs, resolved, toggleScreenReader, setManual, resetA11y }) {
  return (
    <div className='grid gap-3.5 text-[14px]'>
      <div className='rounded-xl border border-ink/12 bg-warm px-3 py-1.5'>
        <div className='flex items-center gap-2'>
          {prefs.screenReader
            ? <Volume2 className='size-4 shrink-0 text-brand' aria-hidden='true' />
            : <VolumeX className='size-4 shrink-0 text-ink-muted' aria-hidden='true' />}
          <div className='flex-1'>
            <Toggle id='a11y-sr' label='قارئ الشاشة التلقائي' checked={prefs.screenReader} onChange={toggleScreenReader} />
          </div>
        </div>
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
        className='mt-1 flex min-h-10 items-center justify-center gap-2 rounded-lg border border-ink/16 text-[14px] font-medium text-brand transition-colors hover:bg-mint/60'
      >
        <RotateCcw className='size-4' aria-hidden='true' />
        استعادة الإعدادات الافتراضية
      </button>
    </div>
  )
}

export function AccessibilityMenuButton() {
  const { prefs, resolved, toggleScreenReader, setManual, resetA11y } = useA11y()
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label='إعدادات الإتاحة'
        title='أدوات الإتاحة'
        className='inline-flex h-10 items-center gap-1.5 rounded-xl border border-copper/25 bg-peach px-3 text-[13px] font-medium text-clay transition-colors hover:bg-peach-strong focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/30'
      >
        <Accessibility className='size-4 shrink-0' aria-hidden='true' />
        <span className='hidden md:inline'>الإتاحة</span>
      </PopoverTrigger>
      <PopoverPopup align='end' side='bottom' sideOffset={8} className='w-76 p-4'>
        <div className='mb-3 flex items-center justify-between border-b border-ink/10 pb-2.5'>
          <span className='text-[15px] font-semibold text-ink'>أدوات الإتاحة</span>
          <button
            type='button'
            onClick={() => setOpen(false)}
            aria-label='إغلاق قائمة الإتاحة'
            className='rounded-lg p-1 text-ink-muted transition-colors hover:bg-sand hover:text-ink'
          >
            <X className='size-4' aria-hidden='true' />
          </button>
        </div>
        <AccessibilityControls
          prefs={prefs}
          resolved={resolved}
          toggleScreenReader={toggleScreenReader}
          setManual={setManual}
          resetA11y={resetA11y}
        />
      </PopoverPopup>
    </Popover>
  )
}

export const useA11y = () => useContext(A11y)
