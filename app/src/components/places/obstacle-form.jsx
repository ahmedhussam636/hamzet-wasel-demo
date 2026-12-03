import { useState } from 'react'
import { Link } from 'react-router-dom'
import { places as placesApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { CoordinatesFields } from './coordinates-fields'
import { LIMITS, parseCoords } from './utils'

const EMPTY_COORDS = { latitude: '', longitude: '' }

// POST /places/obstacles. A registered place supplies its own coordinates;
// a public road needs the reporter's coordinates.
export function ObstacleForm({ places, signedIn, onReported }) {
  const { run, isPending } = useAction()
  const [placeId, setPlaceId] = useState('')
  const [desc, setDesc] = useState('')
  const [coords, setCoords] = useState(EMPTY_COORDS)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const pending = isPending('report')
  const place = places.find(p => p.id === placeId)

  const submit = async e => {
    e.preventDefault()
    if (pending) return
    const description = desc.trim()
    if (description.length < LIMITS.obstacleMin) return setError(`صف العائق في ${LIMITS.obstacleMin} أحرف على الأقل`)
    if (description.length > LIMITS.obstacle) return setError(`الوصف أطول من ${LIMITS.obstacle} حرف`)
    const pos = place ? parseCoords(place.latitude, place.longitude) : parseCoords(coords.latitude, coords.longitude)
    if (pos.error) return setError(place ? 'لا تتوفر إحداثيات لهذا المكان، اختر «طريق عام» وأدخل موقعك' : pos.error)
    setError('')
    const res = await run('report', () => placesApi.reportObstacle({ placeId: place ? place.id : null, description, latitude: pos.latitude, longitude: pos.longitude }), { onError: setError })
    if (res.ok) {
      setDesc('')
      setCoords(EMPTY_COORDS)
      setSent(true)
      onReported?.(res.data)
    }
  }

  return (
    <aside className={`${cardClass} p-5 sm:p-6`} aria-labelledby='obstacle-title'>
      <h2 id='obstacle-title' className='text-[17px] font-semibold text-[#172B2C]'>الإبلاغ عن عائق في الطريق</h2>
      <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>نبّه المستخدمين الآخرين إلى أعمال صيانة أو عائق في طريقهم</p>
      {!signedIn ? (
        <p className='mt-5 text-[14px] leading-[1.6] text-[#172B2C]'>
          <Link to='/login' className='font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]'>سجّل الدخول</Link> لتتمكن من الإبلاغ عن عائق
        </p>
      ) : (
        <form className='mt-5 grid gap-4' onSubmit={submit} noValidate>
          <div className='grid gap-2'>
            <label htmlFor='ob-place' className='text-[14px] font-medium text-[#172B2C]'>المكان</label>
            <select id='ob-place' value={placeId} onChange={e => { setPlaceId(e.target.value); setError(''); setSent(false) }} className={cn(fieldClass, 'min-h-11')}>
              <option value=''>طريق عام خارج الأماكن المسجلة</option>
              {places.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          {!place && (
            <fieldset className='grid gap-2'>
              <legend className='mb-2 text-[14px] font-medium text-[#172B2C]'>موقع العائق</legend>
              <CoordinatesFields idBase='ob' value={coords} onChange={v => { setCoords(v); setError('') }} onError={setError} />
            </fieldset>
          )}
          <div className='grid gap-2'>
            <label htmlFor='ob-desc' className='text-[14px] font-medium text-[#172B2C]'>وصف العائق</label>
            <textarea id='ob-desc' rows={4} maxLength={LIMITS.obstacle} placeholder='ما العائق، وأين يقع تقريباً' value={desc} onChange={e => { setDesc(e.target.value); setSent(false); setError('') }} className={cn(fieldClass, 'leading-[1.7]')} required />
          </div>
          {error && <Alert tone='error'>{error}</Alert>}
          <Button type='submit' size='lg' className='w-full' disabled={pending}>{pending ? 'جارٍ الإرسال…' : 'إرسال البلاغ'}</Button>
          {sent && <Alert tone='success'>تم إرسال البلاغ، ويظهر للمستخدمين بعد مراجعته</Alert>}
        </form>
      )}
    </aside>
  )
}
