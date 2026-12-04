import { DIRECTORY_ITEM_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function TypeLabel({ type }) {
  return <span className='inline-flex items-center rounded-md bg-mint px-2 py-0.5 text-[13px] font-medium text-brand'>{DIRECTORY_ITEM_TYPES[type] || type}</span>
}

export function InquiryStatus({ replied, waitingLabel, attention }) {
  if (replied) return <span className='text-[13px] font-medium text-brand'>تم الرد</span>
  return (
    <span className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-[13px] font-medium', attention ? 'bg-peach text-clay' : 'bg-ink/5 text-ink-muted')}>
      {waitingLabel}
    </span>
  )
}
