import { useState } from 'react'
import { social as socialApi } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { PopUp } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

// target: { kind: 'post' | 'comment', id } or null.
// POST /social/posts/{id}/report or POST /social/comments/{id}/report
export function ReportDialog({ target, onClose }) {
  const { run, isPending } = useAction()
  const [reason, setReason] = useState('')
  const busy = isPending('report')
  const isComment = target?.kind === 'comment'

  const close = () => {
    if (busy) return
    setReason('')
    onClose()
  }

  const submit = async () => {
    const text = reason.trim()
    if (!target || !text || busy) return
    const res = await run(
      'report',
      () => (isComment ? socialApi.reportComment(target.id, text) : socialApi.reportPost(target.id, text)),
      { success: 'تم إرسال البلاغ للمراجعة' },
    )
    if (res.ok) {
      setReason('')
      onClose()
    }
  }

  return (
    <PopUp
      open={!!target}
      onClose={close}
      title={isComment ? 'الإبلاغ عن تعليق' : 'الإبلاغ عن منشور'}
      description='أوضح سبب الإبلاغ ليراجعه فريق الأمان.'
      actions={
        <>
          <Button variant='destructive' loading={busy} disabled={!reason.trim()} onClick={submit}>
            {busy ? 'جارٍ الإرسال…' : 'إرسال البلاغ'}
          </Button>
          <Button variant='outline' disabled={busy} onClick={close}>إلغاء</Button>
        </>
      }
    >
      <Textarea rows={3} value={reason} onChange={e => setReason(e.target.value)} maxLength={1000} placeholder='سبب الإبلاغ' aria-label='سبب الإبلاغ' />
    </PopUp>
  )
}
