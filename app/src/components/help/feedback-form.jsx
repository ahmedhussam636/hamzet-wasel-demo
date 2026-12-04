import { useState } from 'react'
import { help } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'
import { LIMITS } from './utils'

// POST /help/requests/{id}/feedback — rates the other party (1-5) after completion
export function FeedbackForm({ requestId, onSent, className }) {
  const { run, isPending } = useAction()
  const [rating, setRating] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(null)
  const pending = isPending('feedback')

  if (sent) return <Alert tone='success'>تم إرسال تقييمك ({sent.rating} من 5): {sent.comment || 'بدون تعليق'}</Alert>

  const submit = async e => {
    e.preventDefault()
    if (pending) return
    const value = Number(rating)
    if (!Number.isInteger(value) || value < 1 || value > 5) return setError('اختر تقييماً من 1 إلى 5')
    if (comment.trim().length > LIMITS.comment) return setError(`التعليق أطول من ${LIMITS.comment} حرف`)
    const body = { rating: value, comment: comment.trim() }
    const res = await run('feedback', () => help.feedback(requestId, body.rating, body.comment || null), {
      success: 'تم إرسال تقييمك، شكراً لك',
      onError: setError,
    })
    if (res.ok) {
      setSent(body)
      onSent?.(body)
    }
  }

  return (
    <form className={cn('grid gap-3', className)} onSubmit={submit} noValidate>
      <h3 className='text-[17px] font-semibold text-[#172B2C]'>تقييم المساعدة</h3>
      <div className='flex flex-wrap items-center gap-3'>
        <NativeSelect aria-label='التقييم' value={rating} onChange={e => { setRating(e.target.value); setError('') }} wrapperClassName='w-28 shrink-0'>
          <option value=''>التقييم</option>
          {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} من 5</option>)}
        </NativeSelect>
        <Input
          aria-label='تعليق اختياري'
          placeholder='تعليق اختياري'
          maxLength={LIMITS.comment}
          value={comment}
          onChange={e => { setComment(e.target.value); setError('') }}
          className='w-auto min-w-[180px] flex-1'
        />
        <Button type='submit' size='lg' loading={pending} disabled={!rating}>{pending ? 'جارٍ الإرسال…' : 'إرسال التقييم'}</Button>
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
    </form>
  )
}
