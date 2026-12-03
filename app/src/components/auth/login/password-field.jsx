import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { inputClass } from './styles'

export function PasswordField({ id, value, onChange, invalid, describedBy, autoComplete = 'current-password' }) {
  const [show, setShow] = useState(false)
  return (
    <div className='relative'>
      {/* The field is LTR, so ps-* is its left padding, where the toggle sits */}
      <input
        id={id}
        type={show ? 'text' : 'password'}
        dir='ltr'
        autoComplete={autoComplete}
        value={value}
        onChange={e => onChange(e.target.value)}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        maxLength={128}
        className={cn(inputClass, 'ps-24')}
      />
      <button
        type='button'
        onClick={() => setShow(s => !s)}
        aria-pressed={show}
        aria-controls={id}
        className='absolute inset-y-1 end-1 flex min-w-20 items-center justify-center gap-1.5 rounded-md px-2.5 text-[14px] font-medium text-[#174B4E] transition-colors hover:bg-[#E3EFEF]/70 focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
      >
        {show ? <EyeOff className='size-4' aria-hidden='true' /> : <Eye className='size-4' aria-hidden='true' />}
        {show ? 'إخفاء' : 'إظهار'}
      </button>
    </div>
  )
}
