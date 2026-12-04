import { useState } from 'react'
import { Plus } from 'lucide-react'
import { assist } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PHRASE_MAX, PHRASES_LIMIT } from './utils'

// POST /tools/phrases
export function CustomPhraseForm({ count, existing, onAdded }) {
  const { run, isPending } = useAction()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const pending = isPending('add')
  const full = count >= PHRASES_LIMIT

  const submit = async e => {
    e.preventDefault()
    const value = text.trim()
    if (!value || pending) return
    if (value.length > PHRASE_MAX) return setError(`العبارة أطول من ${PHRASE_MAX} حرف`)
    if (full) return setError(`وصلت إلى الحد الأقصى (${PHRASES_LIMIT} عبارة). احذف عبارة لتضيف أخرى`)
    if (existing.includes(value)) return setError('هذه العبارة محفوظة بالفعل')
    const res = await run('add', () => assist.addPhrase(value), { success: 'تم حفظ العبارة في حسابك', onError: setError })
    if (res.ok) {
      setText('')
      onAdded?.(res.data)
    }
  }

  return (
    <form onSubmit={submit} noValidate className='mt-4 grid gap-2'>
      <div className='flex gap-2'>
        <Input
          value={text}
          maxLength={PHRASE_MAX}
          onChange={e => { setText(e.target.value); setError('') }}
          placeholder='أضف عبارتك المخصصة لحفظها في حسابك'
          aria-label='عبارة مخصصة جديدة'
        />
        <Button type='submit' variant='outline' loading={pending} disabled={!text.trim() || full}>
          {!pending && <Plus className='size-4' aria-hidden='true' />}
          {pending ? 'جارٍ الحفظ…' : 'حفظ'}
        </Button>
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
    </form>
  )
}
