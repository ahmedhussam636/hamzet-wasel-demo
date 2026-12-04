import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Crosshair, FileText, MapPin, RefreshCw, Upload, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '@/components/shadcn-studio/logo'
import { Button } from '@/components/ui/button'
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

// 1. Onboarding page frame: a sand step rail at the start edge, the form column beside it
export function OnboardingFrame({ rail, mobileBar, children }) {
  return (
    <div className='min-h-screen bg-white lg:grid lg:grid-cols-[320px_minmax(0,1fr)]'>
      <div className='hidden border-e border-[#172B2C]/10 bg-[#FAF6F2] lg:block'>
        <aside className='sticky top-0 flex h-screen flex-col px-8 py-8'>
          <div className='flex items-center justify-between gap-3'>
            <Logo />
            <Link to='/login' className='text-[14px] font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4 hover:text-[#237272]'>تسجيل الدخول</Link>
          </div>
          <div className='mt-14 min-h-0 flex-1 overflow-y-auto pb-20'>{rail}</div>
        </aside>
      </div>

      <div className='flex min-h-screen flex-col'>
        <header className='flex items-center justify-between gap-4 border-b border-[#172B2C]/10 px-4 py-3 sm:px-8 lg:hidden'>
          <Logo />
          <Link to='/login' className='text-[14px] font-medium text-[#174B4E] underline decoration-[#174B4E]/40 underline-offset-4'>تسجيل الدخول</Link>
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
      <p className='text-[13px] text-[#595959]'>إنشاء حساب</p>
      <h2 className='mt-1 text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{title}</h2>
      {intro && <p className='mt-2 text-[14px] leading-[1.7] text-[#595959]'>{intro}</p>}
      <ol className='mt-8' aria-label='مراحل إنشاء الحساب'>
        {steps.map((s, i) => {
          const done = current > s.id
          const active = current === s.id
          return (
            <li key={s.id} aria-current={active ? 'step' : undefined} className='relative flex gap-3 pb-6 last:pb-0'>
              {i < steps.length - 1 && (
                <span aria-hidden='true' className={cn('absolute start-[13px] top-8 bottom-1 w-px', done ? 'bg-[#174B4E]' : 'bg-[#172B2C]/15')} />
              )}
              <span
                className={cn(
                  'relative flex size-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums',
                  done || active ? 'bg-[#174B4E] text-white' : 'border border-[#172B2C]/20 bg-white text-[#595959]',
                  active && 'ring-4 ring-[#174B4E]/15',
                )}
              >
                {done ? <Check className='size-3.5' strokeWidth={2.5} aria-label='مكتملة' /> : s.id}
              </span>
              <div className='min-w-0 pt-0.5'>
                <p className={cn('text-[15px] leading-6', active ? 'font-semibold text-[#172B2C]' : done ? 'text-[#172B2C]' : 'text-[#595959]')}>{s.label}</p>
                {s.hint && <p className='mt-0.5 text-[13px] leading-[1.6] text-[#595959]'>{s.hint}</p>}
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
    <div className='border-b border-[#172B2C]/10 px-4 py-3 sm:px-8 lg:hidden'>
      <Progress value={done} aria-label='مراحل إنشاء الحساب' aria-valuetext={`الخطوة ${step} من ${steps.length}`} className='gap-2'>
        <div className='flex items-baseline justify-between gap-3 text-[14px]'>
          <ProgressLabel className='text-[14px] font-semibold text-[#172B2C]'>{s ? s.label : 'اكتمل التسجيل'}</ProgressLabel>
          <ProgressValue className='shrink-0 text-[14px] font-normal text-[#595959]'>{() => `الخطوة ${step} من ${steps.length}`}</ProgressValue>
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
        <label htmlFor={id} className='text-[14px] font-medium text-[#172B2C]'>{label}</label>
        {optional && <span className='text-[12px] text-[#595959]'>اختياري</span>}
      </div>

      {value ? (
        <div className='flex items-center justify-between gap-3 rounded-xl border border-[#174B4E]/30 bg-white p-3'>
          <div className='flex min-w-0 items-center gap-3'>
            {value.preview ? (
              <img src={value.preview} alt={label} className='size-12 shrink-0 rounded-lg border border-[#172B2C]/12 object-cover' />
            ) : (
              <span className='flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#E3EFEF] text-[#174B4E]'>
                <FileText className='size-5' />
              </span>
            )}
            <div className='min-w-0'>
              <p className='truncate text-[14px] font-medium text-[#172B2C]'>{value.name}</p>
              <p className='text-[12px] text-[#237272]'>تم الرفع بنجاح</p>
            </div>
          </div>
          <button
            type='button'
            aria-label={`حذف ${label}`}
            onClick={() => onChange(null)}
            className='rounded-lg p-1.5 text-[#595959] hover:bg-[#D93E39]/10 hover:text-[#D93E39]'
          >
            <X className='size-4' />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className='flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#172B2C]/28 bg-white px-4 py-5 text-center transition-colors hover:border-[#174B4E] hover:bg-[#E3EFEF]/30'
        >
          <Upload className='size-5 text-[#174B4E]' strokeWidth={1.75} />
          <span className='text-[14px] font-medium text-[#172B2C]'>اضغط لاختيار ملف</span>
          {hint && <span className='text-[12px] text-[#595959]'>{hint}</span>}
          <input id={id} type='file' accept={accept} onChange={handleFile} className='sr-only' />
        </label>
      )}
    </div>
  )
}

// 3. Interactive Map Pin Picker (works offline with radius visualization + optional browser geolocation)
export function InteractiveLocationMap({ pin, onChange, radiusKm = 5, areaLabel }) {
  const [locating, setLocating] = useState(false)

  const handleClick = e => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100))
    const y = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100))
    // Map normalized coords around Mansoura/Egypt for realistic coordinate display
    const lat = +(31.0409 + (50 - y) * 0.0025).toFixed(4)
    const lng = +(31.3785 + (x - 50) * 0.0025).toFixed(4)
    onChange({ x, y, lat, lng })
  }

  const locateMe = () => {
    if (!navigator.geolocation) {
      onChange({ x: 50, y: 50, lat: 31.0409, lng: 31.3785 })
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        onChange({ x: 52, y: 48, lat: +pos.coords.latitude.toFixed(4), lng: +pos.coords.longitude.toFixed(4) })
        setLocating(false)
      },
      () => {
        onChange({ x: 50, y: 50, lat: 31.0409, lng: 31.3785 })
        setLocating(false)
      },
      { timeout: 5000 },
    )
  }

  const circlePx = Math.min(180, Math.max(44, radiusKm * 6))

  return (
    <div className='grid gap-2'>
      <div className='flex items-center justify-between'>
        <span className='text-[14px] font-medium text-[#172B2C]'>تحديد الموقع على الخريطة التفاعلية</span>
        <Button type='button' variant='outline' size='xs' loading={locating} onClick={locateMe}>
          <Crosshair className='size-3.5' /> موقعي الحالي
        </Button>
      </div>

      <div
        role='button'
        tabIndex={0}
        aria-label='خريطة تفاعلية: انقر لتحديد موقعك الجغرافي'
        onClick={handleClick}
        onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); locateMe() } }}
        className='relative h-52 w-full cursor-crosshair overflow-hidden rounded-xl border border-[#172B2C]/20 bg-[#E5F2F2]'
      >
        {/* Stylized street grid SVG background */}
        <svg viewBox='0 0 400 200' className='h-full w-full' aria-hidden='true'>
          <rect width='400' height='200' fill='#E5F2F2' />
          <path d='M0 40 H400 M0 95 H400 M0 150 H400 M70 0 V200 M160 0 V200 M260 0 V200 M340 0 V200' stroke='#FFFFFF' strokeWidth='6' />
          <path d='M0 120 Q140 80 280 130 T400 100' fill='none' stroke='#CBE3DF' strokeWidth='14' />
          <rect x='90' y='52' width='55' height='32' rx='4' fill='#F5E8DF' />
          <rect x='180' y='108' width='65' height='32' rx='4' fill='#F5E8DF' />
          <rect x='275' y='48' width='50' height='35' rx='4' fill='#F5E8DF' />
        </svg>

        {/* Radius Circle + Pin */}
        <div
          className='pointer-events-none absolute -translate-x-1/2 -translate-y-1/2'
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
        >
          <span
            className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#174B4E]/45 bg-[#174B4E]/15'
            style={{ width: circlePx, height: circlePx }}
          />
          <span className='relative flex size-8 items-center justify-center rounded-full bg-[#E14A22] text-white shadow-md ring-2 ring-white'>
            <MapPin className='size-4' />
          </span>
        </div>

        <span className='pointer-events-none absolute bottom-2 start-2 rounded-lg bg-white/95 px-2.5 py-1 text-[12px] font-medium text-[#172B2C] shadow-xs'>
          {areaLabel} · نطاق <bdi className='tabular-nums'>{radiusKm}</bdi> كم · <bdi dir='ltr' className='tabular-nums text-[#595959]'>{pin.lat}, {pin.lng}</bdi>
        </span>
      </div>
      <p className='text-[12px] text-[#595959]'>انقر على أي نقطة في الخريطة لتحريك الدبوس وتحديد نطاق تغطيتك التقريبي.</p>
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
      <div className='relative flex h-60 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#172B2C]/20 bg-[#172B2C]/5'>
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
            <span className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]'>
              <Camera className='size-7' strokeWidth={1.75} />
            </span>
            <p className='text-[14px] font-medium text-[#172B2C]'>الكاميرا الأمامية جاهزة لالتقاط صورة للوجه</p>
          </div>
        )}
      </div>

      {camError && <p role='alert' className='text-[13px] text-[#D93E39]'>{camError}</p>}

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
            <label className='inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#174B4E]/35 bg-white px-3.5 text-[14px] font-medium text-[#174B4E] hover:bg-[#E3EFEF]/60'>
              <Upload className='size-4' /> رفع صورة بديلة
              <input type='file' accept='image/*' onChange={uploadFallback} className='sr-only' />
            </label>
          </>
        )}
      </div>
    </div>
  )
}
