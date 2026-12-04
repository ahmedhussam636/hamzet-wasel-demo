import { useState } from 'react'
import { MessageSquarePlus } from 'lucide-react'
import { chat as chatApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { cardClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { conversationId, isUuid } from './utils'

// POST /chat/conversations { userId }: opens (or creates) the direct conversation.
// onOpened(id) receives the conversation id.
export function NewConversationForm({ meId, onOpened }) {
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [userId, setUserId] = useState('')
  const busy = isPending('open')
  const value = userId.trim()

  const submit = async e => {
    e.preventDefault()
    if (!value || busy) return
    if (!isUuid(value)) return toast('معرّف المستخدم غير صحيح. انسخه كما هو من ملف المستخدم.', 'error', { id: 'new-conversation' })
    if (meId && value.toLowerCase() === String(meId).toLowerCase()) return toast('لا يمكنك بدء محادثة مع نفسك', 'error', { id: 'new-conversation' })
    const res = await run('open', () => chatApi.open(value))
    if (!res.ok) return
    setUserId('')
    onOpened(conversationId(res.data))
  }

  return (
    <form onSubmit={submit} className={cn(cardClass, 'flex flex-wrap items-center gap-3 p-4')}>
      <MessageSquarePlus className='size-5 shrink-0 text-[#174B4E]' aria-hidden='true' />
      <Input
        value={userId}
        onChange={e => setUserId(e.target.value)}
        dir='ltr'
        spellCheck={false}
        autoComplete='off'
        placeholder='ابدأ محادثة جديدة عبر معرّف المستخدم (User ID)'
        aria-label='بدء محادثة جديدة: معرّف المستخدم'
        aria-invalid={value && !isUuid(value) ? true : undefined}
        className='w-auto min-w-[220px] flex-1 text-end'
      />
      <Button type='submit' loading={busy} disabled={!value}>
        {busy ? 'جارٍ الفتح…' : 'بدء محادثة'}
      </Button>
    </form>
  )
}
