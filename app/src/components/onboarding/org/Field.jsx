import { Field as CossField, FieldError, FieldLabel } from '@/components/ui/field'

// Label + control + inline error on the coss Field: the control inside gets aria-invalid and
// aria-describedby from the Field automatically
export function Field({ id, label, error, className = 'grid min-w-0 gap-1.5', children }) {
  return (
    <CossField invalid={!!error} className={className}>
      <FieldLabel htmlFor={id} className='text-[15px] font-medium'>{label}</FieldLabel>
      {children}
      <FieldError match={!!error}>{error}</FieldError>
    </CossField>
  )
}

export function StepHeading({ title, children }) {
  return (
    <div>
      <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>{title}</h1>
      {children && <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>{children}</p>}
    </div>
  )
}
