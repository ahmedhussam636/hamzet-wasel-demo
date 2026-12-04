import { PhoneInput } from '@/components/arc/phone-input/phone-input'
import { cn } from '@/lib/utils'

// Phone number on the uiarc PhoneInput, Egypt only (the API accepts Egyptian mobiles).
// The form keeps whatever string it had: the component emits E.164 ("+2010…"), which
// normalizeEgyptPhone() in lib/api turns back into "010…", so validation and payloads
// stay as they were. Numbers read left to right, so the control itself is LTR while
// the Arabic label and error around it stay RTL.
const COUNTRIES = ['EG']

const toE164 = raw => {
  const v = String(raw || '').replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[^\d+]/g, '')
  if (!v) return ''
  if (v.startsWith('+')) return v
  if (v.startsWith('00')) return `+${v.slice(2)}`
  if (v.startsWith('0')) return `+20${v.slice(1)}`
  return `+20${v}`
}

export function PhoneField({
  id,
  label,
  hideLabel = false,
  value,
  onChange,
  error,
  hint,
  required,
  disabled,
  className,
}) {
  return (
    <div className={cn('grid gap-1.5', className)}>
      {label && !hideLabel && (
        <label htmlFor={id} className='text-[14px] font-medium text-ink'>{label}</label>
      )}
      <div dir='ltr' className='[&_[id$=-error]]:[direction:rtl] [&_[id$=-hint]]:[direction:rtl]'>
        <PhoneInput
          id={id}
          label={label || 'رقم الهاتف'}
          hideLabel
          value={toE164(value)}
          onValueChange={next => onChange?.(next)}
          defaultCountry='EG'
          countries={COUNTRIES}
          preferredCountries={COUNTRIES}
          validate={false}
          required={required}
          disabled={disabled}
          description={hint}
          error={error || undefined}
        />
      </div>
    </div>
  )
}
