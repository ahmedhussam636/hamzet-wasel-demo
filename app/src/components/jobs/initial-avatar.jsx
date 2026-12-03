import { cn } from '@/lib/utils'

// First letter of a name on a soft teal disc (decorative: the name is always printed next to it)
export function InitialAvatar({ name, className }) {
  return (
    <span aria-hidden='true' className={cn('flex size-10 shrink-0 items-center justify-center rounded-full bg-[#E3EFEF] text-[15px] font-semibold text-[#174B4E]', className)}>
      {(name || '؟').slice(0, 1)}
    </span>
  )
}
