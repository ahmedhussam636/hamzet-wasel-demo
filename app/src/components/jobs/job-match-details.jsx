import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { Reasons } from '@/components/kit'
import { jobs as jobsApi } from '@/lib/api/endpoints'
import { reasons as normalizeReasons } from '@/lib/api/normalize'
import { useAsync } from '@/lib/async'
import { useLookups } from '@/lib/lookups'
import { cn } from '@/lib/utils'
import { focusRing } from './utils'

// "Why it fits you": the server's match reasons (from GET /jobs, or GET /jobs/{id}/match when the
// list did not include them), the accommodations the job offers, and its accessibility notes.
export function JobMatchDetails({ job }) {
  const { accName } = useLookups()
  const [open, setOpen] = useState(false)
  // Fetched once, on the first open, and kept afterwards
  const [requested, setRequested] = useState(false)
  const onToggle = e => {
    const isOpen = e.currentTarget.open
    setOpen(isOpen)
    if (isOpen) setRequested(true)
  }
  const match = useAsync(
    async () => normalizeReasons((await jobsApi.match(job.id))?.reasons),
    [job.id],
    { enabled: requested && job.reasons.length === 0 },
  )
  const reasons = job.reasons.length > 0 ? job.reasons : null

  return (
    <details className='group rounded-xl border border-[#172B2C]/10 px-4' onToggle={onToggle}>
      <summary className={cn('flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-medium text-[#174B4E] [&::-webkit-details-marker]:hidden', focusRing)}>
        لماذا يناسبك
        <ChevronDown className='size-4 transition-transform group-open:rotate-180' aria-hidden='true' />
      </summary>
      <div className='grid gap-3 pb-4'>
        {reasons
          ? <Reasons reasons={reasons} />
          : open && (
            <AsyncState state={match} rows={1} loadingLabel='جارٍ حساب التوافق' empty={<p className='text-[14px] text-[#595959]'>لا تتوفر أسباب توافق لهذه الوظيفة</p>}>
              {list => <Reasons reasons={list} />}
            </AsyncState>
          )}

        {job.accommodations.length > 0 && (
          <div className='grid gap-2 border-t border-[#172B2C]/10 pt-3'>
            <p className='text-[14px] font-medium text-[#172B2C]'>التسهيلات التي توفرها الوظيفة</p>
            <ul className='flex flex-wrap gap-x-5 gap-y-1.5 text-[14px]'>
              {job.accommodations.map(a => (
                <li key={String(a)} className='flex items-center gap-1.5 text-[#172B2C]'>
                  <Check className='size-4 shrink-0 text-[#174B4E]' strokeWidth={2.4} aria-hidden='true' />
                  {accName(a)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {job.accessibilityInformation && (
          <p className='border-t border-[#172B2C]/10 pt-3 text-[14px] leading-[1.7] text-[#595959]'>{job.accessibilityInformation}</p>
        )}
      </div>
    </details>
  )
}
