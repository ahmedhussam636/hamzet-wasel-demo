import { useState } from 'react'
import { help } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert, PopUp } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { LIMITS } from './utils'

// "Report a safety issue" link + dialog: POST /help/requests/{id}/safety-report
export function SafetyReport({ requestId }) {
  const { run, isPending } = useAction()
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const pending = isPending('report')

  if (sent) return <Alert tone='warning'>أرسلت بلاغ سلامة للإدارة، وهو قيد المراجعة</Alert>

  const close = () => { if (!pending) { setOpen(false); setError('') } }
  const submit = async () => {
    if (pending) return
    const description = text.trim()
    if (description.length < LIMITS.reportMin) return setError(`اشرح ما حدث في ${LIMITS.reportMin} أحرف على الأقل`)
    if (description.length > LIMITS.report) return setError(`البلاغ أطول من ${LIMITS.report} حرف`)
    const res = await run('report', () => help.safetyReport(requestId, description), {
      success: 'تم إرسال البلاغ إلى الإدارة',
      onError: setError,
    })
    if (res.ok) {
      setText('')
      setOpen(false)
      setSent(true)
    }
  }

  return (
    <div>
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='inline-flex min-h-10 items-center rounded-lg text-[14px] font-medium text-[#C8401A] underline underline-offset-4 hover:text-[#D93E39] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
      >
        الإبلاغ عن مشكلة سلامة
      </button>
      <PopUp
        open={open}
        onClose={close}
        title='الإبلاغ عن مشكلة سلامة'
        description='يصل البلاغ مباشرة إلى فريق الإدارة لمراجعته فوراً، ويمكن تعليق الحساب المخالف'
        actions={
          <>
            <Button variant='destructive' size='lg' loading={pending} disabled={!text.trim()} onClick={submit}>
              {pending ? 'جارٍ الإرسال…' : 'إرسال البلاغ'}
            </Button>
            <Button variant='outline' size='lg' disabled={pending} onClick={close}>إلغاء</Button>
          </>
        }
      >
        <Field invalid={!!error} className='gap-3'>
          <Textarea
            rows={4}
            aria-label='تفاصيل البلاغ'
            placeholder='اشرح ما حدث بوضوح'
            maxLength={LIMITS.report}
            value={text}
            onChange={e => { setText(e.target.value); setError('') }}
          />
          <FieldError match={!!error}>{error}</FieldError>
        </Field>
      </PopUp>
    </div>
  )
}
