import { Alert } from '@/components/kit'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import { useLookups } from '@/lib/lookups'
import { StepHeading } from './step-heading'
import { INTERVIEW_TIMES, timeLabel } from './utils'

// Step 9: preferred interview day and time (the team confirms the exact slot)
export function StepInterview({ form, set }) {
  const { days, dayName } = useLookups()
  return (
    <div className='grid gap-5'>
      <StepHeading title='تحديد موعد المقابلة الشخصية'>اختر اليوم والوقت المناسبين لإجراء مقابلة قصيرة عبر الإنترنت مع فريق همزة وصل.</StepHeading>

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field className='gap-1.5'>
          <FieldLabel htmlFor='v-iday' className='text-[15px] font-medium'>اليوم المناسب</FieldLabel>
          <NativeSelect id='v-iday' size='lg' value={form.interviewDay} onChange={e => set({ interviewDay: e.target.value })}>
            <option value=''>اختر اليوم المناسب</option>
            {days.map(d => <option key={d.key} value={d.key}>{d.name}</option>)}
          </NativeSelect>
        </Field>
        <Field className='gap-1.5'>
          <FieldLabel htmlFor='v-itime' className='text-[15px] font-medium'>الوقت المناسب</FieldLabel>
          <NativeSelect id='v-itime' size='lg' value={form.interviewTime} onChange={e => set({ interviewTime: e.target.value })}>
            <option value=''>اختر الوقت المناسب</option>
            {INTERVIEW_TIMES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </NativeSelect>
        </Field>
      </div>

      {form.interviewDay && form.interviewTime && (
        <Alert tone='success' title='ملخص الموعد المختار'>
          ستُعقد المقابلة القصيرة يوم <strong>{dayName(form.interviewDay)}</strong> الساعة <strong>{timeLabel(form.interviewTime)}</strong>، وسنرسل لك الرابط عبر بريدك الإلكتروني.
        </Alert>
      )}
    </div>
  )
}
