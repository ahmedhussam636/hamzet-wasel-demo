import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const digitsOnly = v => v.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/\D/g, '').slice(0, 8)

// A one-time code field with its confirm button
export function CodeForm({ id, label, busy, onSubmit }) {
  const [code, setCode] = useState('')
  const submit = async e => {
    e.preventDefault()
    if (busy || code.length < 4) return
    const ok = await onSubmit(code)
    if (ok) setCode('')
  }
  return (
    <form onSubmit={submit}>
      <Field>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        <div className='flex gap-2'>
          <Input
            id={id}
            dir='ltr'
            inputMode='numeric'
            autoComplete='one-time-code'
            value={code}
            onChange={e => setCode(digitsOnly(e.target.value))}
            className='text-center tracking-widest'
          />
          <Button type='submit' loading={busy} disabled={code.length < 4}>تأكيد</Button>
        </div>
      </Field>
    </form>
  )
}

export function VerifiedBadge() {
  return (
    <span className='inline-flex items-center gap-1 text-[13px] font-medium text-[#174B4E]'>
      <CheckCircle2 className='size-4' aria-hidden='true' /> موثّق
    </span>
  )
}
