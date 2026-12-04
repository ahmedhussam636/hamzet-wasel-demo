import { useState } from 'react'
import { places } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NativeSelect } from '@/components/ui/native-select'
import { LIMITS } from './utils'

// PUT /places/{id}/review — adds or updates my review; resolves with the updated place
export function PlaceReviewForm({ placeId, onSaved }) {
  const { run, isPending } = useAction()
  const [rating, setRating] = useState('')
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const pending = isPending('review')
  const idBase = `review-${placeId}`

  const submit = async e => {
    e.preventDefault()
    if (pending) return
    const value = Number(rating)
    if (!Number.isInteger(value) || value < 1 || value > 5) return setError('اختر تقييماً من 1 إلى 5')
    if (comment.trim().length > LIMITS.comment) return setError(`التعليق أطول من ${LIMITS.comment} حرف`)
    const res = await run('review', () => places.review(placeId, value, comment.trim() || null), { success: 'تم حفظ تقييمك للمكان', onError: setError })
    if (res.ok) {
      setRating('')
      setComment('')
      onSaved?.(res.data)
    }
  }

  return (
    <form onSubmit={submit} noValidate className='grid gap-2' aria-label='قيّم هذا المكان'>
      <div className='flex flex-wrap items-center gap-2'>
        <Field className='w-28 shrink-0'>
          <FieldLabel htmlFor={`${idBase}-rating`} className='sr-only'>التقييم</FieldLabel>
          <NativeSelect id={`${idBase}-rating`} value={rating} onChange={e => { setRating(e.target.value); setError('') }}>
            <option value=''>التقييم</option>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} من 5</option>)}
          </NativeSelect>
        </Field>
        <Input
          aria-label='تعليق اختياري على المكان'
          placeholder='تعليق اختياري عن مستوى الإتاحة'
          maxLength={LIMITS.comment}
          value={comment}
          onChange={e => { setComment(e.target.value); setError('') }}
          className='w-auto min-w-[160px] flex-1'
        />
        <Button type='submit' variant='outline' size='lg' loading={pending} disabled={!rating}>{pending ? 'جارٍ الحفظ…' : 'حفظ التقييم'}</Button>
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
    </form>
  )
}
