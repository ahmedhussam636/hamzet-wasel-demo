import { useState } from 'react'
import { help } from '@/lib/api/endpoints'
import { useAction, useAsync } from '@/lib/async'
import { useLookups } from '@/lib/lookups'
import { prettyDateTime } from '@/lib/api/normalize'
import { Tag, cardClass } from '@/components/kit'
import { ErrorBlock } from '@/components/async-state'
import { ActiveHelpPanel } from './active-help-panel'
import { CancelRequestButton } from './cancel-request-button'
import { FeedbackForm } from './feedback-form'
import { FlowProgress } from './flow-progress'
import { OffersSection } from './offers-section'
import { SafetyReport } from './safety-report'
import { AWAITING_LABEL, CATEGORIES, LIVE_CHAT_STATUSES, MODE_PHRASE, STATUS_LABELS, flowStep, statusTone, toDetail } from './utils'

// One of my help requests. The summary comes from /help/requests/mine; the detail
// (offers, pick awaiting confirmation, assigned volunteer) from GET /help/requests/{id}.
export function RequestCard({ request: summary, onChanged }) {
  const lookups = useLookups()
  const { run, isPending } = useAction()
  const [rated, setRated] = useState(false)
  const [selecting, setSelecting] = useState(null)
  const detailState = useAsync(async () => toDetail(await help.get(summary.id), summary), [summary.id, summary.status])
  const detail = detailState.data
  const r = detail?.request || summary
  const awaitingOfferId = detail?.awaitingOfferId
  const assigned = !!detail?.assignedVolunteerId
  const titleId = `req-${r.id}`
  const skill = (lookups?.skills || []).find(s => s.id === r.skillId)
  const title = skill?.name || CATEGORIES[r.category] || r.category || 'طلب مساعدة'

  const select = async offer => {
    if (selecting) return
    setSelecting(offer.id)
    const res = await run('accept', () => help.accept(r.id, offer.id), { success: `تم اختيار عرض ${offer.volunteerName}، وننتظر تأكيده` })
    setSelecting(null)
    if (res.ok && res.data) detailState.setData(toDetail(res.data, r))
    else detailState.reload()
  }

  const complete = async () => {
    if (isPending('complete')) return
    const res = await run('complete', () => help.complete(r.id), { success: 'تم إنهاء المساعدة' })
    if (res.ok) onChanged?.()
  }

  const cancel = async () => {
    const res = await run('cancel', () => help.cancel(r.id), { success: 'تم إلغاء الطلب' })
    if (res.ok) onChanged?.()
    return res.ok
  }

  return (
    <article className={`${cardClass} grid gap-6 p-5 sm:p-6`} aria-labelledby={titleId}>
      <header className='grid gap-4'>
        <div>
          <div className='flex flex-wrap items-center gap-2'>
            <h2 id={titleId} className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{title}</h2>
            <Tag tone={statusTone(r.status)}>{r.status === 'open' && awaitingOfferId ? AWAITING_LABEL : STATUS_LABELS[r.status] || r.status}</Tag>
            {r.urgency === 'urgent' && <Tag tone='warn'>عاجل</Tag>}
            {(r.status === 'open' || r.status === 'accepted') && (
              <span className='ms-auto'><CancelRequestButton pending={isPending('cancel')} onConfirm={cancel} /></span>
            )}
          </div>
          <p className='mt-1 text-[14px] text-[#595959]'>
            {MODE_PHRASE[r.helpMode] || 'مساعدة'}{r.area ? ` في ${r.area}` : ''}
            {r.scheduledAt ? <>، الموعد <bdi>{prettyDateTime(r.scheduledAt)}</bdi></> : null}
          </p>
          <p className='mt-3 text-[15px] leading-[1.7] text-[#172B2C]'>{r.description}</p>
        </div>
        <FlowProgress step={flowStep(r.status, !!awaitingOfferId, rated)} />
      </header>

      {detailState.error && !detail && <ErrorBlock error={detailState.error} onRetry={detailState.reload} title='تعذر تحميل تفاصيل الطلب' />}

      {r.status === 'open' && (
        <OffersSection
          requestId={r.id}
          titleId={titleId}
          awaitingOfferId={awaitingOfferId}
          offersCount={r.offersCount}
          selecting={selecting}
          onSelect={select}
        />
      )}

      {LIVE_CHAT_STATUSES.has(r.status) && (
        <ActiveHelpPanel requestId={r.id} volunteerName={detail?.assignedVolunteerName} completing={isPending('complete')} onComplete={complete} />
      )}

      {r.status === 'completed' && (
        <FeedbackForm requestId={r.id} onSent={() => setRated(true)} className='border-t border-[#172B2C]/10 pt-5' />
      )}

      {(assigned || LIVE_CHAT_STATUSES.has(r.status) || r.status === 'completed') && <SafetyReport requestId={r.id} />}
    </article>
  )
}
