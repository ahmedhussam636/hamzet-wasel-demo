import { PasswordField } from '@/components/arc/password-field/password-field'
import { PasswordStrength, createPasswordRules } from '@/components/arc/password-strength/password-strength'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

// App-facing password fields on the uiarc components. Forms label them from outside
// (FieldLabel htmlFor={id}), so the arc components' own empty <label> is hidden.
// Pass `shown`/`onShownChange` to share visibility between a password and its confirmation.

// Typing an existing password (login, confirmation, current password)
export function PasswordInput({ shown, onShownChange, showToggle = true, className, groupClassName, size: _size, ...props }) {
  return (
    <div className={cn('[&_label:empty]:hidden', groupClassName)}>
      <PasswordField
        maxLength={128}
        visible={shown}
        onVisibleChange={onShownChange}
        showToggle={showToggle}
        className={className}
        {...props}
      />
    </div>
  )
}

// The backend only requires the length; the other rules are guidance shown as the person types
const RULES = createPasswordRules({ minLength: MIN_PASSWORD })

// Creating a password: strength meter plus the requirements list
export function NewPasswordInput({ shown, onShownChange, error, className, groupClassName, size: _size, ...props }) {
  return (
    <div className={cn('[&_label:empty]:hidden', groupClassName)}>
      <PasswordStrength
        maxLength={128}
        rules={RULES}
        shortLength={MIN_PASSWORD}
        revealed={shown}
        onRevealedChange={onShownChange}
        error={error}
        className={className}
        {...props}
      />
    </div>
  )
}
