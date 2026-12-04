import { useState } from 'react'
import { Send } from 'lucide-react'
import { chat as chatApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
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
    <form onSubmit={submit} className='border-t border-[#172B2C]/10 pt-4'>
      <InputGroup>
        <InputGroupInput
          value={text}
          onChange={e => setText(e.target.value)}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder='اكتب رسالة'
          aria-label='نص الرسالة'
        />
        <InputGroupAddon align='inline-end'>
          <Button type='submit' size='sm' className='h-9' loading={busy} disabled={!text.trim()}>
            {!busy && <Send className='size-4' aria-hidden='true' />}
            {busy ? 'جارٍ الإرسال…' : 'إرسال'}
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
