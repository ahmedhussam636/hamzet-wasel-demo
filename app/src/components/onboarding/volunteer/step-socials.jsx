import { StepHeading } from './step-heading'
import { TextField } from './text-field'
import { SOCIALS } from './utils'

// Step 7: at least one social profile link (https)
export function StepSocials({ form, set, errors = {} }) {
  return (
    <div className='grid gap-4'>
      <StepHeading title='حسابات التواصل الاجتماعي'>أدخل روابط حساباتك الشخصية لتعزيز الموثوقية أثناء المراجعة (حساب واحد على الأقل).</StepHeading>
      <div className='grid gap-3'>
        {SOCIALS.map(s => (
          <TextField
            key={s.key}
            id={`v-${s.key}`}
            label={s.label}
            type='url'
            ltr
            inputMode='url'
            maxLength={300}
            value={form[s.key]}
            error={errors[s.key] || errors.socials}
            onChange={e => set({ [s.key]: e.target.value })}
            placeholder={s.placeholder}
          />
        ))}
      </div>
    </div>
  )
}
