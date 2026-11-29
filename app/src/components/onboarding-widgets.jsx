import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Crosshair, FileText, MapPin, RefreshCw, Upload, X } from 'lucide-react'
import { ProgressBar } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// 1. Clean horizontal stepper (for <= 5 steps) or compact numbered progress bar (for 9 steps)
export function WizardStepper({ steps, current }) {
  if (steps.length > 6) {
    const label = steps.find(s => s.id === current)?.label || ''
    return (
      <div className='mb-7 grid gap-2'>
        <div className='flex items-center justify-between text-[13px]'>
          <span className='font-semibold text-[#174B4E]'>الخطوة {current} من {steps.length}: {label}</span>
          <span className='tabular-nums text-[#595959]'>{Math.round((current / steps.length) * 100)}٪</span>
        </div>
        <ProgressBar value={(current / steps.length) * 100} />
      </div>
    )
  }

  return (
    <nav aria-label='مراحل إنشاء الحساب' className='mb-8'>
      <ol className='flex items-start justify-between'>
        {steps.map((s, idx) => {
          const done = current > s.id
          const active = current === s.id
          return (
            <li key={s.id} className='relative flex flex-1 flex-col items-center text-center'>
              {idx < steps.length - 1 && (
                <span
                  aria-hidden='true'
                  className={cn(
                    'pointer-events-none absolute top-[18px] start-[calc(50%+20px)] end-[calc(-50%+20px)] h-[2px] transition-colors',
                    done ? 'bg-[#174B4E]' : 'bg-[#172B2C]/15',
                  )}
                />
              )}
              <span
                aria-current={active ? 'step' : undefined}
                className={cn(
                  'relative z-10 flex size-9 items-center justify-center rounded-full border-2 text-[14px] font-semibold tabular-nums transition-colors',
                  done
                    ? 'border-[#174B4E] bg-[#174B4E] text-white'
                    : active
                      ? 'border-[#174B4E] bg-[#174B4E] text-white ring-4 ring-[#174B4E]/18'
                      : 'border-[#172B2C]/20 bg-white text-[#595959]',
                )}
              >
                {done ? <Check className='size-4' strokeWidth={2.5} /> : s.id}
              </span>
              <span className={cn('mt-2 hidden text-[12px] sm:block', active ? 'font-semibold text-[#172B2C]' : done ? 'font-medium text-[#174B4E]' : 'text-[#595959]')}>
                {s.label}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

// 2. File / Image Upload Field with live preview
export function FileUploadField({ id, label, hint, accept = 'image/*', value, onChange, optional = false, isImage = true }) {
  const handleFile = e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (isImage && file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = () => onChange({ name: file.name, preview: reader.result })
      reader.readAsDataURL(file)
    } else {
      onChange({ name: file.name, preview: null })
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
          <Upload className='size-5 text-[#174B4E]' strokeWidth={1.7} />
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
          className='pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-200'
          style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
        >
          <span
            className='absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#174B4E]/45 bg-[#174B4E]/15 transition-all'
            style={{ width: circlePx, height: circlePx }}
          />
          <span className='relative flex size-8 items-center justify-center rounded-full bg-[#8A3F24] text-white shadow-md ring-2 ring-white'>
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
              <Camera className='size-7' strokeWidth={1.6} />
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
