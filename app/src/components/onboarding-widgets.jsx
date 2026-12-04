import { useEffect, useRef, useState } from 'react'
import { Camera, Check, FileText, RefreshCw, Upload, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '@/components/shadcn-studio/logo'
import { Button } from '@/components/ui/button'
import { LocationPicker } from '@/components/ui/location-picker'
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

// 1. Onboarding page frame: a sand step rail at the start edge, the form column beside it
export function OnboardingFrame({ rail, mobileBar, children }) {
  return (
    <div className='min-h-screen bg-surface lg:grid lg:grid-cols-[320px_minmax(0,1fr)]'>
      <div className='hidden border-e border-ink/10 bg-sand lg:block'>
        <aside className='sticky top-0 flex h-screen flex-col px-8 py-8'>
          <div className='flex items-center justify-between gap-3'>
            <Logo />
            <Link to='/login' className='text-[14px] font-medium text-brand underline decoration-brand/40 underline-offset-4 hover:text-brand-2'>تسجيل الدخول</Link>
          </div>
          <div className='mt-14 min-h-0 flex-1 overflow-y-auto pb-20'>{rail}</div>
        </aside>
      </div>

      <div className='flex min-h-screen flex-col'>
        <header className='flex items-center justify-between gap-4 border-b border-ink/10 px-4 py-3 sm:px-8 lg:hidden'>
          <Logo />
          <Link to='/login' className='text-[14px] font-medium text-brand underline decoration-brand/40 underline-offset-4'>تسجيل الدخول</Link>
        </header>
        {mobileBar}
        <main className='mx-auto w-full max-w-[664px] flex-1 px-4 pb-32 pt-8 sm:px-8 lg:pb-20 lg:pt-20'>
          {children}
        </main>
      </div>
    </div>
  )
}

// Vertical list of the steps; each one says what it is for, so the path ahead is visible
function StepRail({ steps, current, title, intro }) {
  return (
    <div>
      <p className='text-[13px] text-ink-muted'>إنشاء حساب</p>
      <h2 className='mt-1 text-[20px] font-semibold leading-[1.4] text-ink'>{title}</h2>
      {intro && <p className='mt-2 text-[14px] leading-[1.7] text-ink-muted'>{intro}</p>}
      <ol className='mt-8' aria-label='مراحل إنشاء الحساب'>
        {steps.map((s, i) => {
          const done = current > s.id
          const active = current === s.id
          return (
            <li key={s.id} aria-current={active ? 'step' : undefined} className='relative flex gap-3 pb-6 last:pb-0'>
              {i < steps.length - 1 && (
                <span aria-hidden='true' className={cn('absolute start-[13px] top-8 bottom-1 w-px', done ? 'bg-brand-solid' : 'bg-ink/15')} />
              )}
              <span
                className={cn(
                  'relative flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums',
                  done || active ? 'bg-brand-solid text-white' : 'border border-ink/20 bg-surface text-ink-muted',
                  active && 'ring-4 ring-brand/15',
                )}
              >
                {done ? <Check className='size-3.5' strokeWidth={2.5} aria-label='مكتملة' /> : s.id}
              </span>
              <div className='min-w-0 pt-0.5'>
                <p className={cn('text-[15px] leading-6', active ? 'font-semibold text-ink' : done ? 'text-ink' : 'text-ink-muted')}>{s.label}</p>
                {s.hint && <p className='mt-0.5 text-[13px] leading-[1.6] text-ink-muted'>{s.hint}</p>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

// Compact progress for small screens: coss Progress, filling from the start (right) edge
function StepProgress({ steps, current }) {
  const s = steps.find(x => x.id === current)
  const step = Math.min(current, steps.length)
  const done = Math.min(100, Math.round(((s ? current : steps.length) / steps.length) * 100))
  return (
    <div className='border-b border-ink/10 px-4 py-3 sm:px-8 lg:hidden'>
      <Progress value={done} aria-label='مراحل إنشاء الحساب' aria-valuetext={`الخطوة ${step} من ${steps.length}`} className='gap-2'>
        <div className='flex items-baseline justify-between gap-3 text-[14px]'>
          <ProgressLabel className='text-[14px] font-semibold text-ink'>{s ? s.label : 'اكتمل التسجيل'}</ProgressLabel>
          <ProgressValue className='shrink-0 text-[14px] font-normal text-ink-muted'>{() => `الخطوة ${step} من ${steps.length}`}</ProgressValue>
        </div>
        <ProgressTrack className='h-1.5'>
          <ProgressIndicator />
        </ProgressTrack>
      </Progress>
    </div>
  )
}

export function WizardFrame({ steps, current, title, intro, children }) {
  return (
    <OnboardingFrame
      rail={<StepRail steps={steps} current={current} title={title} intro={intro} />}
      mobileBar={<StepProgress steps={steps} current={current} />}
    >
      {children}
    </OnboardingFrame>
  )
}

// 2. File / Image Upload Field with live preview
// value: { name, preview, file } — file is the picked File, kept so it can be uploaded later
export function FileUploadField({ id, label, hint, accept = 'image/*', value, onChange, optional = false, isImage = true, maxSizeMb = 10, onError }) {
  const handleFile = e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > maxSizeMb * 1024 * 1024) {
      onError?.(`حجم الملف أكبر من ${maxSizeMb} ميجابايت. اختر ملفاً أصغر`)
      return
    }
    if (isImage && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => onChange({ name: file.name, preview: reader.result, file })
      reader.onerror = () => onError?.('تعذرت قراءة الملف، جرّب ملفاً آخر')
      reader.readAsDataURL(file)
    } else {
      onChange({ name: file.name, preview: null, file })
    }
  }

  return (
    <div className='grid gap-1.5'>
      <div className='flex items-baseline justify-between'>
        <label htmlFor={id} className='text-[14px] font-medium text-ink'>{label}</label>
        {optional && <span className='text-[12px] text-ink-muted'>اختياري</span>}
      </div>

      {value ? (
        <div className='flex items-center justify-between gap-3 rounded-xl border border-brand/30 bg-surface p-3'>
          <div className='flex min-w-0 items-center gap-3'>
            {value.preview ? (
              <img src={value.preview} alt={label} className='size-12 shrink-0 rounded-lg border border-ink/12 object-cover' />
            ) : (
              <span className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-mint text-brand'>
                <FileText className='size-5' />
              </span>
            )}
            <div className='min-w-0'>
              <p className='truncate text-[14px] font-medium text-ink'>{value.name}</p>
              <p className='text-[12px] text-brand-2'>تم الرفع بنجاح</p>
            </div>
          </div>
          <button
            type='button'
            aria-label={`حذف ${label}`}
            onClick={() => onChange(null)}
            className='rounded-lg p-1.5 text-ink-muted hover:bg-danger/10 hover:text-danger'
          >
            <X className='size-4' />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className='flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-ink/28 bg-surface px-4 py-5 text-center transition-colors hover:border-brand hover:bg-mint/30'
        >
          <Upload className='size-5 text-brand' strokeWidth={1.75} />
          <span className='text-[14px] font-medium text-ink'>اضغط لاختيار ملف</span>
          {hint && <span className='text-[12px] text-ink-muted'>{hint}</span>}
          <input id={id} type='file' accept={accept} onChange={handleFile} className='sr-only' />
        </label>
      )}
    </div>
  )
}

// 3. Map pin picker on a real map (OpenStreetMap). Keeps the { x, y, lat, lng } pin shape
// callers already store; x/y are no longer meaningful and stay as they were.
export function InteractiveLocationMap({ pin, onChange, radiusKm = 5, areaLabel }) {
  const point = pin && Number.isFinite(pin.lat) && Number.isFinite(pin.lng) ? { lat: pin.lat, lng: pin.lng } : null
  return (
    <div className='grid gap-2'>
      <span className='text-[14px] font-medium text-ink'>حدد موقعك على الخريطة</span>
      <LocationPicker
        value={point}
        onChange={p => { if (p) onChange({ ...(pin || {}), lat: p.lat, lng: p.lng }) }}
        clearable={false}
        radiusKm={radiusKm}
        height={240}
        label='خريطة لتحديد موقعك ونطاق تحركك'
        caption={<>{areaLabel} · نطاق <bdi className='tabular-nums'>{radiusKm}</bdi> كم</>}
      />
      <p className='text-[12px] text-ink-muted'>انقر على الخريطة أو اسحب الدبوس لتحديد موقعك؛ الدائرة توضح نطاق التحرك التقريبي.</p>
    </div>
  )
}

// 4. Selfie Camera Capture (WebRTC front camera + fallback file upload)
export function SelfieCameraCapture({ value, onChange }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const [cameraOn, setCameraOn] = useState(false)
  const [camError, setCamError] = useState('')

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    setCameraOn(false)
  }

  useEffect(() => () => stopCamera(), [])

  const startCamera = async () => {
    setCamError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } })
      streamRef.current = stream
      setCameraOn(true)
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream
      }, 60)
    } catch {
      setCamError('تعذر تشغيل الكاميرا في هذا المتصفح — يمكنك رفع صورة شخصية بدلاً من ذلك.')
    }
  }

  const capturePhoto = () => {
    const v = videoRef.current
    if (!v) return
    const canvas = document.createElement('canvas')
    canvas.width = v.videoWidth || 480
    canvas.height = v.videoHeight || 360
    canvas.getContext('2d').drawImage(v, 0, 0, canvas.width, canvas.height)
    onChange(canvas.toDataURL('image/jpeg', 0.85))
    stopCamera()
  }

  const uploadFallback = e => {
    const f = e.target.files?.[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = () => onChange(reader.result)
    reader.readAsDataURL(f)
  }

  return (
    <div className='grid gap-3'>
      <div className='relative flex h-60 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-ink/20 bg-ink/5'>
        {value ? (
          <img src={value} alt='صورة التحقق الحيوي للوجه' className='h-full w-full object-cover' />
        ) : cameraOn ? (
          <>
            <video ref={videoRef} autoPlay playsInline muted className='h-full w-full -scale-x-100 object-cover' />
            {/* Face framing oval */}
            <span className='pointer-events-none absolute h-44 w-36 rounded-full border-2 border-dashed border-white/90 shadow-xs' />
          </>
        ) : (
          <div className='grid justify-items-center gap-2 px-4 text-center'>
            <span className='flex size-14 items-center justify-center rounded-full bg-mint text-brand'>
              <Camera className='size-7' strokeWidth={1.75} />
            </span>
            <p className='text-[14px] font-medium text-ink'>الكاميرا الأمامية جاهزة لالتقاط صورة للوجه</p>
          </div>
        )}
      </div>

      {camError && <p role='alert' className='text-[13px] text-danger'>{camError}</p>}

      <div className='flex flex-wrap items-center justify-center gap-2'>
        {value ? (
          <Button type='button' variant='outline' onClick={() => { onChange(null); startCamera() }}>
            <RefreshCw className='size-4' /> إعادة الالتقاط
          </Button>
        ) : cameraOn ? (
          <>
            <Button type='button' onClick={capturePhoto}><Camera className='size-4' /> التقاط الصورة</Button>
            <Button type='button' variant='outline' onClick={stopCamera}>إلغاء</Button>
          </>
        ) : (
          <>
            <Button type='button' onClick={startCamera}><Camera className='size-4' /> فتح الكاميرا</Button>
            <label className='inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-brand/35 bg-surface px-3.5 text-[14px] font-medium text-brand hover:bg-mint/60'>
              <Upload className='size-4' /> رفع صورة بديلة
              <input type='file' accept='image/*' onChange={uploadFallback} className='sr-only' />
            </label>
          </>
        )}
      </div>
    </div>
  )
}
