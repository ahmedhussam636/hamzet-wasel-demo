import { useRef, useState } from 'react'
import { Lock } from 'lucide-react'
import { Alert, Checkbox, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { feed as feedApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { cn } from '@/lib/utils'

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
  const errId = `txt-err-${job.id}`

  return (
    <form onSubmit={submit} aria-label={`التقديم على وظيفة ${job.title}`} aria-busy={submitting || undefined} className='enter grid gap-5 rounded-xl border border-[#172B2C]/12 bg-white p-5'>
      <div className='grid gap-2'>
        <label htmlFor={txtId} className='text-[15px] font-medium text-[#172B2C]'>نبذة عنك وعن خبرتك</label>
        <textarea
          id={txtId}
          rows={3}
          maxLength={4000}
          placeholder='مثال: لدي خبرة سنتين في خدمة العملاء والعمل عن بعد'
          value={text}
          onChange={e => { setText(e.target.value); setError('') }}
          aria-invalid={!!error}
          aria-describedby={error ? errId : undefined}
          className={cn(fieldClass, 'leading-[1.7]')}
        />
        {error && <div id={errId}><Alert tone='error'>{error}</Alert></div>}
      </div>

      <div className='grid gap-3'>
        <Checkbox
          id={`sh-${job.id}`}
          checked={share}
          onChange={v => { setShare(v); if (!v) setNeeds('') }}
          label='أريد مشاركة احتياجاتي وتسهيلات العمل طوعاً مع الشركة'
        />
        {share && (
          <textarea
            rows={2}
            maxLength={2000}
            aria-label='الاحتياجات التي تشاركها'
            placeholder='مثال: أحتاج قارئ شاشة وساعات عمل مرنة'
            value={needs}
            onChange={e => setNeeds(e.target.value)}
            className={cn(fieldClass, 'leading-[1.7]')}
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
        <Button type='submit' size='lg' disabled={submitting} className='w-full sm:w-auto'>
          {submitting ? 'جارٍ الإرسال…' : 'إرسال الطلب'}
        </Button>
      </div>
    </form>
  )
}
