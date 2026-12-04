import { Alert } from '@/components/kit'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import { DatePicker } from '@/components/ui/date-picker'
import { useLookups } from '@/lib/lookups'
import { StepHeading } from './step-heading'
import { INTERVIEW_TIMES, timeLabel } from './utils'

// Step 9: preferred interview day and time (the team confirms the exact slot)
const WEEKDAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x }
const pretty = new Intl.DateTimeFormat('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long' })

export function StepInterview({ form, set }) {
  const { days } = useLookups()
  const allowed = new Set(days.map(d => d.key))
  const today = new Date()
  const min = isoDay(addDays(today, 1))
  const max = isoDay(addDays(today, 21))
  // The API stores the weekday; the date is kept on the form only to show the choice
  const pickDate = iso => {
    if (!iso) return set({ interviewDate: '', interviewDay: '' })
    const [y, m, d] = iso.split('-').map(Number)
    const key = WEEKDAY_KEYS[new Date(y, m - 1, d).getDay()]
    set({ interviewDate: iso, interviewDay: allowed.has(key) ? key : '' })
  }
  const chosen = form.interviewDate ? new Date(`${form.interviewDate}T00:00`) : null
  const offDay = form.interviewDate && !form.interviewDay
  return (
    <div className='grid gap-5'>
      <StepHeading title='تحديد موعد المقابلة الشخصية'>اختر اليوم والوقت المناسبين لإجراء مقابلة قصيرة عبر الإنترنت مع فريق همزة وصل.</StepHeading>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field className='gap-1.5'>
          <FieldLabel htmlFor='v-iday' className='text-[15px] font-medium'>اليوم المناسب</FieldLabel>
          <DatePicker
            id='v-iday'
            value={form.interviewDate || ''}
            onChange={pickDate}
            min={min}
            max={max}
            isDateDisabled={d => !allowed.has(WEEKDAY_KEYS[d.getDay()])}
            invalid={!!offDay}
            placeholder='اختر اليوم المناسب'
            aria-describedby={offDay ? 'v-iday-err' : undefined}
          />
          {offDay && <p id='v-iday-err' className='text-[13px] text-danger'>لا تُعقد مقابلات في هذا اليوم، اختر يوماً آخر</p>}
        </Field>
        <Field className='gap-1.5'>
          <FieldLabel htmlFor='v-itime' className='text-[15px] font-medium'>الوقت المناسب</FieldLabel>
          <NativeSelect id='v-itime' size='lg' value={form.interviewTime} onChange={e => set({ interviewTime: e.target.value })}>
            <option value=''>اختر الوقت المناسب</option>
            {INTERVIEW_TIMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </NativeSelect>
        </Field>
      </div>

      {chosen && form.interviewDay && form.interviewTime && (
        <Alert tone='success' title='ملخص الموعد المختار'>
          ستُعقد المقابلة القصيرة يوم <strong>{chosen ? pretty.format(chosen) : ''}</strong> الساعة <strong>{timeLabel(form.interviewTime)}</strong>، وسنرسل لك الرابط عبر بريدك الإلكتروني.
        </Alert>
      )}
    </div>
  )
}
