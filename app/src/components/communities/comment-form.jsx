import { useState } from 'react'
import { Send } from 'lucide-react'
import { social as socialApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

// POST /social/posts/{id}/comments; onAdded receives the created CommentDto
export function CommentForm({ postId, inputId, onAdded }) {
  const { run, isPending } = useAction()
  const [text, setText] = useState('')
  const busy = isPending('comment')

  const submit = async e => {
    e.preventDefault()
    const body = text.trim()
    if (!body || busy) return
    const res = await run('comment', () => socialApi.comment(postId, body), { success: 'تم إضافة التعليق' })
    if (res.ok) {
      setText('')
      onAdded(res.data)
    }
  }

  return (
    <form onSubmit={submit}>
      <InputGroup>
        <InputGroupInput
          id={inputId}
          value={text}
          onChange={e => setText(e.target.value)}
          maxLength={2000}
          placeholder='أضف تعليقاً…'
          aria-label='أضف تعليقاً'
        />
        <InputGroupAddon align='inline-end'>
          <Button type='submit' size='icon' variant='ghost' loading={busy} disabled={!text.trim()} aria-label='إرسال التعليق'>
            {!busy && <Send className='size-4' aria-hidden='true' />}
          </Button>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
