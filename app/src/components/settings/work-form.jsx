import { useState } from 'react'
import { Alert, Checkbox, Chip } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldOptional } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { employment as employmentApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { SectionActions } from './settings-section'
import { SHIFT_TYPES, hintClass, idsOf, legendClass, toggle } from './utils'

const EXTRA_MAX = 500

// One choice out of a few, as chips; pressing the chosen chip again clears it
function ChoiceChips({ legend, options, value, onChange }) {
  return (
    <fieldset>
      <legend className={cn(legendClass, 'mb-3')}>{legend}</legend>
      <div className='flex flex-wrap gap-2'>
        {Object.entries(options).map(([k, v]) => (
          <Chip key={k} pressed={value === k} onClick={() => onChange(value === k ? null : k)}>{v}</Chip>
        ))}
      </div>
    </fieldset>
  )
}

export function WorkForm({ lookups, initial, onSaved }) {
  const { toast } = useToast()
  const [arrangement, setArrangement] = useState(pick(initial, 'workArrangement') ?? null)
  const [type, setType] = useState(pick(initial, 'employmentType') ?? null)
  const [shift, setShift] = useState(pick(initial, 'shiftType') ?? null)
  const [accIds, setAccIds] = useState(() => idsOf(pick(initial, 'accommodations')))
  const [extra, setExtra] = useState(pick(initial, 'extraAccommodations') ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async e => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try {
      const data = await employmentApi.put({
        workArrangement: arrangement,
        employmentType: type,
        shiftType: shift,
        accommodationIds: accIds,
        extraAccommodations: extra.trim() || null,
        skillIds: idsOf(pick(initial, 'skills')),
      })
      onSaved?.(data)
      toast('تم حفظ تفضيلات العمل وإعادة ترتيب الوظائف')
    } catch (err) { setError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <form onSubmit={save} className='grid gap-8'>
      <fieldset>
        <legend className={legendClass}>التسهيلات التي تحتاجها</legend>
        <p className={hintClass}>نبحث في الوظائف عن هذه التسهيلات ونقدّم ما يوفرها.</p>
        <div className='mt-3 grid gap-x-6 rounded-xl border border-[#172B2C]/12 px-4 py-2 sm:grid-cols-2'>
          {lookups.accommodations.filter(a => a.id != null).map(a => (
            <Checkbox
              key={a.id}
              id={`acc-${a.id}`}
              className='min-h-11 py-2.5 text-[15px]'
              checked={accIds.includes(a.id)}
              onChange={() => setAccIds(toggle(accIds, a.id))}
              label={a.name}
            />
          ))}
        </div>
      </fieldset>

      <Field>
        <FieldLabel htmlFor='work-extra' className={legendClass}>تسهيلات أخرى <FieldOptional>(اختياري)</FieldOptional></FieldLabel>
        <Textarea
          id='work-extra'
          rows={2}
          maxLength={EXTRA_MAX}
          value={extra}
          onChange={e => setExtra(e.target.value)}
          placeholder='اكتب أي تسهيل آخر تحتاجه في مكان العمل'
        />
      </Field>

      <div className='grid gap-8 sm:grid-cols-2 sm:gap-6'>
        <ChoiceChips legend='نظام العمل المفضل' options={WORK_ARRANGEMENTS} value={arrangement} onChange={setArrangement} />
        <ChoiceChips legend='نوع الدوام المفضل' options={EMPLOYMENT_TYPES} value={type} onChange={setType} />
        <ChoiceChips legend='الفترة المناسبة' options={SHIFT_TYPES} value={shift} onChange={setShift} />
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <SectionActions>
        <Button type='submit' size='lg' loading={busy}>حفظ تفضيلات العمل</Button>
      </SectionActions>
    </form>
  )
}
