import { useRef, useState } from 'react'
import { Lock } from 'lucide-react'
import { Checkbox } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { feed as feedApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'

const MIN_TEXT = 10

// Application form (POST /jobs/{jobId}/applications). Needs are sensitive: they are sent only when
// the seeker ticks the box AND writes them, otherwise the field is null.
export function JobApplyForm({ job, onApplied }) {
  const { toast } = useToast()
  const [text, setText] = useState('')
  const [share, setShare] = useState(false)
  const [needs, setNeeds] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const busy = useRef(false)

  const submit = async e => {
    e.preventDefault()
    if (busy.current) return
    if (text.trim().length < MIN_TEXT) return setError(`اكتب نبذة لا تقل عن ${MIN_TEXT} أحرف توضّح خبرتك للشركة`)
    busy.current = true
    setSubmitting(true)
    setError('')
    try {
      const sharedNeeds = share && needs.trim() ? needs.trim() : null
      await feedApi.apply(job.id, text.trim(), sharedNeeds)
      toast(`تم إرسال طلبك لوظيفة ${job.title}`)
      onApplied?.()
    } catch (err) {
      if (err?.status === 409) {
        toast('سبق أن قدّمت على هذه الوظيفة', 'info')
        onApplied?.()
      } else {
        setError(errorMessage(err) || 'تعذر إرسال الطلب')
      }
    } finally {
      busy.current = false
      setSubmitting(false)
    }
  }

  const txtId = `txt-${job.id}`

  return (
    <form onSubmit={submit} aria-label={`التقديم على وظيفة ${job.title}`} aria-busy={submitting || undefined} className='enter grid gap-5 rounded-xl border border-[#172B2C]/12 bg-white p-5'>
      <Field invalid={!!error}>
        <FieldLabel htmlFor={txtId} className='text-[15px]'>نبذة عنك وعن خبرتك</FieldLabel>
        <Textarea
          id={txtId}
          rows={3}
          maxLength={4000}
          placeholder='مثال: لدي خبرة سنتين في خدمة العملاء والعمل عن بعد'
          value={text}
          onChange={e => { setText(e.target.value); setError('') }}
        />
        <FieldError match={!!error}>{error}</FieldError>
      </Field>

      <div className='grid gap-3'>
        <Checkbox
          id={`sh-${job.id}`}
          checked={share}
          onChange={v => { setShare(v); if (!v) setNeeds('') }}
          label='أريد مشاركة احتياجاتي وتسهيلات العمل طوعاً مع الشركة'
        />
        {share && (
          <Textarea
            rows={2}
            maxLength={2000}
            aria-label='الاحتياجات التي تشاركها'
            placeholder='مثال: أحتاج قارئ شاشة وساعات عمل مرنة'
            value={needs}
            onChange={e => setNeeds(e.target.value)}
          />
        )}
        <p className='flex items-start gap-2 text-[14px] leading-[1.6] text-[#595959]'>
          <Lock className='mt-0.5 size-4 shrink-0 text-[#C8401A]' aria-hidden='true' />
          {share
            ? 'ترى الشركة هذا النص فقط، ولا تظهر لها بيانات الإعاقة المسجلة في ملفك.'
            : 'لن تظهر للشركة أي بيانات عن احتياجاتك ما لم تختر مشاركتها.'}
        </p>
      </div>

      <div>
        <Button type='submit' size='lg' loading={submitting} className='w-full sm:w-auto'>
          {submitting ? 'جارٍ الإرسال…' : 'إرسال الطلب'}
        </Button>
      </div>
    </form>
  )
}
