import { useState } from 'react'
import { MapPin, Siren } from 'lucide-react'
import { sos } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert, cardClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldOptional } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { LIMITS, parseCoords } from './utils'

const DEFAULT_MESSAGE = 'نداء طوارئ من منصة همزة وصل'

// POST /sos/alerts. Location is read only when the person presses the button.
export function SosAlertForm({ hasContacts, onSent }) {
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [message, setMessage] = useState('')
  const [coords, setCoords] = useState({ latitude: '', longitude: '' })
  const [locating, setLocating] = useState(false)
  const [error, setError] = useState('')
  const sending = isPending('alert')

  const detectLocation = () => {
    if (!navigator.geolocation) return toast('المتصفح لا يدعم تحديد الموقع الجغرافي', 'info', { id: 'sos-locate' })
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setCoords({ latitude: pos.coords.latitude.toFixed(6), longitude: pos.coords.longitude.toFixed(6) })
        setLocating(false)
        setError('')
        toast('تم تحديد موقعك الحالي', 'success', { id: 'sos-locate' })
      },
      () => {
        setLocating(false)
        toast('تعذر تحديد موقعك تلقائياً. أدخل الإحداثيات يدوياً.', 'error', { id: 'sos-locate' })
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    )
  }

  const submit = async e => {
    e.preventDefault()
    if (sending) return
    const parsed = parseCoords(coords)
    if (parsed.error) return setError(parsed.error)
    const text = message.trim()
    if (text.length > LIMITS.message) return setError(`الرسالة أطول من ${LIMITS.message} حرف`)
    setError('')
    const res = await run('alert', () => sos.alert({ latitude: parsed.latitude, longitude: parsed.longitude, message: text || DEFAULT_MESSAGE }), {
      success: 'تم إرسال نداء الطوارئ لجهات اتصالك',
      onError: msg => setError(msg || 'تعذر إرسال نداء الطوارئ'),
    })
    if (res.ok) {
      setMessage('')
      onSent?.()
    }
  }

  return (
    <form onSubmit={submit} noValidate className={cn(cardClass, 'grid gap-4 border-[#D93E39]/30 bg-[#FFF8F6] p-5 sm:p-6')} aria-labelledby='sos-title'>
      <div className='flex items-center gap-3'>
        <span className='flex size-11 items-center justify-center rounded-xl bg-[#FDEDE7] text-[#C8401A]'>
          <Siren className='size-6' aria-hidden='true' />
        </span>
        <div>
          <h2 id='sos-title' className='text-[20px] font-semibold text-[#172B2C]'>إرسال نداء طوارئ الآن</h2>
          <p className='text-[14px] text-[#595959]'>يُرسل التنبيه مباشرة إلى جهات اتصال الطوارئ المسجلة لديك</p>
        </div>
      </div>

      {hasContacts === false && <Alert tone='warning'>لم تُضف جهات اتصال طوارئ بعد، فلن يصل النداء إلى أحد. أضف جهة اتصال أولاً</Alert>}

      <Field>
        <FieldLabel htmlFor='sos-msg'>رسالة قصيرة <FieldOptional>(اختياري)</FieldOptional></FieldLabel>
        <Textarea
          id='sos-msg'
          rows={3}
          maxLength={LIMITS.message}
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder='مثال: أحتاج مساعدة عاجلة عند محطة المترو'
        />
      </Field>

      <div className='grid gap-3 sm:grid-cols-2'>
        <Input dir='ltr' inputMode='decimal' value={coords.latitude} onChange={e => { setCoords(c => ({ ...c, latitude: e.target.value })); setError('') }} placeholder='خط العرض (Latitude)' aria-label='خط العرض' className='text-end' />
        <Input dir='ltr' inputMode='decimal' value={coords.longitude} onChange={e => { setCoords(c => ({ ...c, longitude: e.target.value })); setError('') }} placeholder='خط الطول (Longitude)' aria-label='خط الطول' className='text-end' />
      </div>

      <div className='flex flex-wrap gap-2'>
        <Button type='button' variant='outline' loading={locating} onClick={detectLocation}>
          {!locating && <MapPin className='size-4' aria-hidden='true' />}
          {locating ? 'جارٍ تحديد الموقع…' : 'تحديد موقعي الحالي'}
        </Button>
        <Button type='submit' variant='destructive' size='lg' loading={sending}>
          {!sending && <Siren className='size-4' aria-hidden='true' />}
          {sending ? 'جارٍ الإرسال…' : 'إرسال نداء الطوارئ'}
        </Button>
      </div>
      {error && <div role='alert'><Alert tone='error'>{error}</Alert></div>}
    </form>
  )
}
