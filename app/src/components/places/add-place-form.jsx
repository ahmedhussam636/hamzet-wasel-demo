import { useState } from 'react'
import { places as placesApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert, Checkbox, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { CoordinatesFields } from './coordinates-fields'
import { LIMITS, parseCoords } from './utils'

const BLANK = { name: '', address: '', source: '', coords: { latitude: '', longitude: '' }, facilities: [] }

// POST /places — admin only
export function AddPlaceForm({ facilityTypes, facilityName, onCreated }) {
  const { run, isPending } = useAction()
  const [form, setForm] = useState(BLANK)
  const [error, setError] = useState('')
  const pending = isPending('create')
  const set = patch => { setForm(f => ({ ...f, ...patch })); setError('') }
  const toggle = key => set({ facilities: form.facilities.includes(key) ? form.facilities.filter(k => k !== key) : [...form.facilities, key] })

  const submit = async e => {
    e.preventDefault()
    if (pending) return
    const name = form.name.trim()
    if (!name) return setError('أدخل اسم المكان')
    if (name.length > LIMITS.name) return setError(`الاسم أطول من ${LIMITS.name} حرف`)
    if (form.address.trim().length > LIMITS.address) return setError(`العنوان أطول من ${LIMITS.address} حرف`)
    if (form.source.trim().length > LIMITS.source) return setError(`جهة التحقق أطول من ${LIMITS.source} حرف`)
    const pos = parseCoords(form.coords.latitude, form.coords.longitude)
    if (pos.error) return setError(pos.error)
    const res = await run('create', () => placesApi.create({
      name,
      address: form.address.trim() || null,
      latitude: pos.latitude,
      longitude: pos.longitude,
      verificationSource: form.source.trim() || null,
      facilities: form.facilities.map(type => ({ type, status: 'available', notes: null })),
    }), { success: 'تمت إضافة المكان', onError: setError })
    if (res.ok) {
      setForm(BLANK)
      onCreated?.(res.data)
    }
  }

  return (
    <section className={`${cardClass} p-5 sm:p-6`} aria-labelledby='add-place-title'>
      <h2 id='add-place-title' className='text-[17px] font-semibold text-[#172B2C]'>إضافة مكان مهيأ</h2>
      <form className='mt-5 grid gap-4' onSubmit={submit} noValidate>
        <div className='grid gap-2'>
          <label htmlFor='pl-name' className='text-[14px] font-medium text-[#172B2C]'>اسم المكان</label>
          <input id='pl-name' value={form.name} maxLength={LIMITS.name} onChange={e => set({ name: e.target.value })} className={fieldClass} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='pl-address' className='text-[14px] font-medium text-[#172B2C]'>العنوان</label>
          <input id='pl-address' value={form.address} maxLength={LIMITS.address} onChange={e => set({ address: e.target.value })} className={fieldClass} />
        </div>
        <fieldset className='grid gap-2'>
          <legend className='mb-2 text-[14px] font-medium text-[#172B2C]'>الإحداثيات</legend>
          <CoordinatesFields idBase='pl' value={form.coords} onChange={coords => set({ coords })} onError={setError} />
        </fieldset>
        <div className='grid gap-2'>
          <label htmlFor='pl-source' className='text-[14px] font-medium text-[#172B2C]'>جهة التحقق</label>
          <input id='pl-source' value={form.source} maxLength={LIMITS.source} onChange={e => set({ source: e.target.value })} className={fieldClass} />
        </div>
        {facilityTypes.length > 0 && (
          <fieldset className='grid gap-2'>
            <legend className='mb-2 text-[14px] font-medium text-[#172B2C]'>مرافق الإتاحة المتوفرة</legend>
            {facilityTypes.map(k => (
              <Checkbox key={k} id={`pl-fac-${k}`} checked={form.facilities.includes(k)} onChange={() => toggle(k)} label={facilityName(k)} />
            ))}
          </fieldset>
        )}
        {error && <Alert tone='error'>{error}</Alert>}
        <Button type='submit' size='lg' className='w-full' disabled={pending}>{pending ? 'جارٍ الحفظ…' : 'إضافة المكان'}</Button>
      </form>
    </section>
  )
}
