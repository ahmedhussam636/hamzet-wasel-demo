import { PasswordInput } from '@/components/ui/password-input'

// Login password field on the coss PasswordInput (InputGroup + show/hide toggle)
export function PasswordField({ id, value, onChange, invalid, describedBy, autoComplete = 'current-password' }) {
  return (
    <PasswordInput
      id={id}
      size='lg'
      autoComplete={autoComplete}
      value={value}
      onChange={e => onChange(e.target.value)}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
    />
  )
}
