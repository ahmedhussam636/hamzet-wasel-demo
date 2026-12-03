import { useState } from 'react'
import { fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// One-line reply box under an inquiry thread. onSend(text) resolves truthy when the server accepted it.
export function MessageForm({ id, label, placeholder, submitLabel, pending, onSend }) {
  const [text, setText] = useState('')
  return (
    <form
      className='flex gap-2'
      onSubmit={async e => {
        e.preventDefault()
        const body = text.trim()
        if (!body || pending) return
        if (await onSend(body)) setText('')
      }}
    >
      <label htmlFor={id} className='sr-only'>{label}</label>
      <input id={id} placeholder={placeholder} value={text} maxLength={2000} onChange={e => setText(e.target.value)} className={cn(fieldClass, 'min-h-10 min-w-0 flex-1')} />
      <Button type='submit' className='h-10 px-4 text-[14px]' disabled={pending || !text.trim()} aria-busy={pending || undefined}>
        {pending ? 'جارٍ الإرسال…' : submitLabel}
      </Button>
    </form>
  )
}
