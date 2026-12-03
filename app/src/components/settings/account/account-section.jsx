import { useState } from 'react'
import { Alert } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { profile as profileApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { useLookups } from '@/lib/lookups'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'
import { SectionActions, SettingsSection } from '../settings-section'
import { field, labelClass } from '../utils'
import { AvatarPicker } from './avatar-picker'

const VISIBILITY = { public: 'للجميع', followers: 'للمتابعين فقط', private: 'لي فقط' }

export function AccountSection() {
  const { me, patchMe } = useStore()
  const { cities } = useLookups()
  const { toast } = useToast()
  const [name, setName] = useState(me.display_name || '')
  const [city, setCity] = useState(me.city || '')
  const [visibility, setVisibility] = useState(VISIBILITY[me.visibility] ? me.visibility : 'public')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const isOrg = me.role === 'company' || me.role === 'association'
  const cityNames = cities.map(c => c.name)

  const save = async e => {
    e.preventDefault()
    if (busy) return
    setError('')
    if (name.trim().length < 2) return setError('أدخل الاسم (حرفين على الأقل)')
    setBusy(true)
    try {
      // PUT replaces the profile, so the bio is sent back unchanged
      const res = await profileApi.update({ displayName: name.trim(), bio: me.bio || null, city: city || null, visibility })
      patchMe({
        display_name: pick(res, 'displayName') ?? name.trim(),
        city: pick(res, 'city') ?? city,
        visibility: pick(res, 'visibility') ?? visibility,
      })
      toast('تم حفظ بيانات الحساب')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <SettingsSection as='form' id='account' onSubmit={save} title='بيانات الحساب' purpose='صورتك واسمك ومدينتك، وتظهر في المحادثات والطلبات'>
      <AvatarPicker onError={setError} />

      <div className='grid gap-5 sm:grid-cols-2'>
        <div className='grid gap-2'>
          <label htmlFor='acc-name' className={labelClass}>{isOrg ? 'اسم مسؤول الحساب' : 'الاسم'}</label>
          <input id='acc-name' autoComplete='name' maxLength={100} value={name} onChange={e => setName(e.target.value)} className={field} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='acc-city' className={labelClass}>المدينة</label>
          <select id='acc-city' value={city} onChange={e => setCity(e.target.value)} className={field}>
            <option value=''>اختر المدينة</option>
            {city && !cityNames.includes(city) && <option value={city}>{city}</option>}
            {cityNames.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='acc-email' className={labelClass}>البريد الإلكتروني</label>
          <input id='acc-email' type='email' dir='ltr' readOnly aria-describedby='acc-email-hint' value={me.email || ''} className={cn(field, 'bg-[#172B2C]/4 text-end')} />
          <p id='acc-email-hint' className='text-[13px] text-[#595959]'>البريد هو اسم الدخول ولا يمكن تغييره من هنا.</p>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='acc-visibility' className={labelClass}>من يرى ملفك</label>
          <select id='acc-visibility' value={visibility} onChange={e => setVisibility(e.target.value)} className={field}>
            {Object.entries(VISIBILITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <SectionActions>
        <Button type='submit' size='lg' loading={busy}>حفظ بيانات الحساب</Button>
      </SectionActions>
    </SettingsSection>
  )
}
