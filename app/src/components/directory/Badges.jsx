import { DIRECTORY_ITEM_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function TypeLabel({ type }) {
  return <span className='inline-flex items-center rounded-md bg-[#E3EFEF] px-2 py-0.5 text-[13px] font-medium text-[#174B4E]'>{DIRECTORY_ITEM_TYPES[type] || type}</span>
}

export function InquiryStatus({ replied, waitingLabel, attention }) {
  if (replied) return <span className='text-[13px] font-medium text-[#174B4E]'>تم الرد</span>
  return (
    <span className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-[13px] font-medium', attention ? 'bg-[#FDEDE7] text-[#C8401A]' : 'bg-[#172B2C]/5 text-[#595959]')}>
      {waitingLabel}
    </span>
  )
}
