import { useState } from 'react'
import { Alert, Toggle } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { volunteer as volunteerApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { SectionActions } from './settings-section'
import { idsOf, pinFrom } from './utils'
import { VolunteerLocationFields } from './volunteer-location-fields'

// Remote only, or field help within a distance. profile = GET /me/volunteer-profile, location = GET /me/volunteer-location
export function VolunteerForm({ lookups, profile, location, onSaved }) {
  const { toast } = useToast()
  const [fieldEnabled, setFieldEnabled] = useState(pick(profile, 'helpMode') === 'online_and_field')
  const [loc, setLoc] = useState(() => ({
    gov: pick(location, 'governorate') ?? pick(profile, 'governorate') ?? '',
    area: pick(location, 'serviceArea') ?? pick(profile, 'serviceArea') ?? '',
    distance: pick(location, 'serviceRadiusKm') ?? pick(profile, 'serviceRadiusKm') ?? 5,
    pin: pinFrom(pick(location, 'latitude') ?? pick(profile, 'latitude'), pick(location, 'longitude') ?? pick(profile, 'longitude')),
  }))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async e => {
    e.preventDefault()
    if (busy) return
    setError('')
    if (fieldEnabled && (!loc.gov || !loc.area)) return setError('اختر المحافظة والمنطقة أولاً، ثم احفظ نطاق التطوع')
    setBusy(true)
    try {
      const helpMode = fieldEnabled ? 'online_and_field' : 'online_only'
      if (fieldEnabled) {
        await volunteerApi.updateLocation({
          governorate: lookups.govName(loc.gov),
          serviceArea: loc.area,
          latitude: loc.pin.lat,
          longitude: loc.pin.lng,
          serviceRadiusKm: Math.round(loc.distance),
        })
      }
      // PUT replaces the whole profile, so the other fields are sent back unchanged
      await volunteerApi.updateProfile({
        introduction: pick(profile, 'introduction') ?? null,
        helpMode,
        skillLevel: pick(profile, 'skillLevel') ?? 'beginner',
        weeklyHours: pick(profile, 'weeklyHours') ?? 0,
        experienceNotes: pick(profile, 'experienceNotes') ?? null,
        skillIds: idsOf(pick(profile, 'skills')),
      })
      onSaved?.()
      toast(fieldEnabled ? 'تم حفظ نطاق التطوع: عن بُعد وميدانياً' : 'تم حفظ نطاق التطوع: عن بُعد فقط')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={save} className='grid gap-8'>
      <div className='rounded-xl border border-[#172B2C]/12 p-4'>
        <Toggle
          id='vol-field-toggle'
          checked={fieldEnabled}
          onChange={v => { setFieldEnabled(v); setError('') }}
          label='المساعدة الميدانية بالإضافة إلى المساعدة عن بُعد'
        />
        <p className='mt-2 text-[14px] leading-[1.6] text-[#595959]'>
          {fieldEnabled
            ? 'تصلك طلبات المساعدة الميدانية القريبة من موقعك، بالإضافة إلى طلبات المساعدة عن بُعد.'
            : 'حسابك مضبوط حالياً على المساعدة عن بُعد فقط. فعّل هذا الخيار في أي وقت لإضافة موقعك.'}
        </p>
      </div>

      {fieldEnabled && <VolunteerLocationFields lookups={lookups} value={loc} onChange={v => { setLoc(v); setError('') }} />}

      {error && <Alert tone='error'>{error}</Alert>}

      <SectionActions>
        <Button type='submit' size='lg' loading={busy}>حفظ نطاق التطوع</Button>
      </SectionActions>
    </form>
  )
}
