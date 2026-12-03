import { Check } from 'lucide-react'
import { cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'

// One settings section: a heading, a one-line purpose, then its fields
export function SettingsSection({ id, title, purpose, note, tone, as: Tag = 'section', className, children, ...rest }) {
  return (
    <Tag
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(cardClass, 'scroll-mt-24 p-5 sm:p-6', tone === 'danger' && 'border-[#D93E39]/25', className)}
      {...rest}
    >
      <header className='flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-[#172B2C]/10 pb-5'>
        <div className='min-w-0'>
          <h2 id={`${id}-title`} tabIndex={-1} className='text-[20px] font-semibold leading-[1.4] text-[#172B2C] outline-none'>{title}</h2>
          <p className='mt-1 max-w-[60ch] text-[15px] leading-[1.7] text-[#595959]'>{purpose}</p>
        </div>
        {note}
      </header>
      <div className='mt-6 grid gap-8'>{children}</div>
    </Tag>
  )
}

export function AutoSaveNote() {
  return (
    <p className='flex items-center gap-1.5 text-[13px] text-[#595959]'>
      <Check className='size-4 text-[#174B4E]' aria-hidden='true' />
      تُحفظ اختياراتك فور تغييرها
    </p>
  )
}

export function SectionActions({ children }) {
  return <div className='flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/10 pt-5'>{children}</div>
}
