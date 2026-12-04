import { useState } from 'react'
import { Siren } from 'lucide-react'
import { sos } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert, cardClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldOptional } from '@/components/ui/field'
import { LocationPicker } from '@/components/ui/location-picker'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { LIMITS, parseCoords } from './utils'

const DEFAULT_MESSAGE = 'نداء طوارئ من منصة همزة وصل'

// POST /sos/alerts. The device location is read only when the person presses the button;
// otherwise they drop the pin on the map.
export function SosAlertForm({ hasContacts, onSent }) {
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [message, setMessage] = useState('')
  const [coords, setCoords] = useState({ latitude: '', longitude: '' })
  const [error, setError] = useState('')
  const sending = isPending('alert')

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
    <form onSubmit={submit} noValidate className={cn(cardClass, 'grid gap-4 border-danger/30 bg-peach-faint p-5 sm:p-6')} aria-labelledby='sos-title'>
      <div className='flex items-center gap-3'>
        <span className='flex size-11 items-center justify-center rounded-xl bg-peach text-clay'>
          <Siren className='size-6' aria-hidden='true' />
        </span>
        <div>
          <h2 id='sos-title' className='text-[20px] font-semibold text-ink'>إرسال نداء طوارئ الآن</h2>
          <p className='text-[14px] text-ink-muted'>يُرسل التنبيه مباشرة إلى جهات اتصال الطوارئ المسجلة لديك</p>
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

      <fieldset className='grid gap-2'>
        <legend className='mb-2 text-[14px] font-medium text-ink'>موقعك الآن</legend>
        <LocationPicker
          idBase='sos'
          value={coords.latitude !== '' ? { lat: Number(coords.latitude), lng: Number(coords.longitude) } : null}
          onChange={p => { setCoords(p ? { latitude: String(p.lat), longitude: String(p.lng) } : { latitude: '', longitude: '' }); setError('') }}
          onError={msg => toast(msg, 'error', { id: 'sos-locate' })}
          height={220}
        />
      </fieldset>

      <div className='flex flex-wrap gap-2'>
        <Button type='submit' variant='destructive' size='lg' loading={sending}>
          {!sending && <Siren className='size-4' aria-hidden='true' />}
          {sending ? 'جارٍ الإرسال…' : 'إرسال نداء الطوارئ'}
        </Button>
      </div>
      {error && <div role='alert'><Alert tone='error'>{error}</Alert></div>}
    </form>
  )
}
