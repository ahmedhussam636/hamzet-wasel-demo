import { useState } from 'react'
import { Send } from 'lucide-react'
import { chat as chatApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { MAX_MESSAGE_LENGTH } from './utils'

// POST /chat/conversations/{id}/messages { body }; onSent receives the ChatMessageDto
export function MessageComposer({ conversationId, onSent }) {
  const { run, isPending } = useAction()
  const [text, setText] = useState('')
  const busy = isPending('send')

  const submit = async e => {
    e.preventDefault()
    const body = text.trim()
    if (!body || busy) return
    const res = await run('send', () => chatApi.send(conversationId, body))
    if (res.ok) {
      setText('')
      onSent(res.data, body)
    }
  }

  return (
    <form onSubmit={submit} className='flex gap-2 border-t border-[#172B2C]/10 pt-4'>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        maxLength={MAX_MESSAGE_LENGTH}
        className={fieldClass}
        placeholder='اكتب رسالة'
        aria-label='نص الرسالة'
      />
      <Button type='submit' size='lg' disabled={busy || !text.trim()}>
        <Send className='size-4' aria-hidden='true' />
        {busy ? 'جارٍ الإرسال…' : 'إرسال'}
      </Button>
    </form>
  )
}
