import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

// Password field built from coss InputGroup: the input plus a show/hide toggle addon.
// Pass `shown`/`onShownChange` to share visibility between a password and its confirmation.
export function PasswordInput({ shown, onShownChange, showToggle = true, className, groupClassName, size, ...props }) {
  const [localShown, setLocalShown] = useState(false)
  const visible = shown ?? localShown
  const setVisible = onShownChange ?? setLocalShown

  return (
    <InputGroup className={groupClassName}>
      <InputGroupInput
        type={visible ? 'text' : 'password'}
        dir='ltr'
        maxLength={128}
        size={size}
        className={cn('text-end', className)}
        {...props}
      />
      {showToggle && (
        <InputGroupAddon align='inline-end'>
          <button
            type='button'
            onClick={() => setVisible(!visible)}
            aria-pressed={visible}
            aria-controls={props.id}
            aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
            disabled={props.disabled}
            className='flex size-9 items-center justify-center rounded-md text-[#595959] transition-colors hover:bg-[#E3EFEF]/70 hover:text-[#174B4E] focus-visible:ring-3 focus-visible:ring-[#174B4E]/25 disabled:opacity-50'
          >
            {visible ? <EyeOff className='size-[18px]' aria-hidden='true' /> : <Eye className='size-[18px]' aria-hidden='true' />}
          </button>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
