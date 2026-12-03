import { useState } from 'react'
import { Lock, Send } from 'lucide-react'
import { fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LIMITS } from './utils'

// onSend(text) resolves true when the message was delivered
export function MessageComposer({ sending, onSend }) {
  const [text, setText] = useState('')

  const submit = async e => {
    e.preventDefault()
    const value = text.trim()
    if (!value || sending || value.length > LIMITS.message) return
    if (await onSend(value)) setText('')
  }

  return (
    <div className='border-t border-[#172B2C]/10 p-4 sm:px-6'>
      <form className='flex gap-2' onSubmit={submit}>
        <input
          aria-label='اكتب رسالتك'
          placeholder='اكتب رسالتك'
          maxLength={LIMITS.message}
          value={text}
          onChange={e => setText(e.target.value)}
          className={cn(fieldClass, 'min-h-12 min-w-0 flex-1 text-[16px]')}
        />
        <Button type='submit' size='lg' className='h-12 px-5' disabled={sending || !text.trim()}>
          <Send className='size-[18px] -scale-x-100' strokeWidth={1.75} aria-hidden='true' />
          {sending ? 'جارٍ الإرسال…' : 'إرسال'}
        </Button>
      </form>
      <p className='mt-2.5 flex items-start gap-2 text-[13px] leading-[1.6] text-[#595959]'>
        <Lock className='mt-0.5 size-3.5 shrink-0 text-[#C8401A]' aria-hidden='true' />
        لا تشارك رقم هاتفك أو عنوانك الدقيق في المحادثة
      </p>
    </div>
  )
}
