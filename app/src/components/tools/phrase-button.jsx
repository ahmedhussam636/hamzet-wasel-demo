import { Volume2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { phraseButtonClass } from './utils'

// Pressing a phrase selects it and speaks it at once
export function PhraseButton({ text, active, onPick, className }) {
  return (
    <button type='button' aria-pressed={active} onClick={() => onPick(text)} className={cn(phraseButtonClass(active), className)}>
      <span className='min-w-0 break-words'>{text}</span>
      <Volume2 className='size-4 shrink-0 text-[#174B4E]' aria-hidden='true' />
    </button>
  )
}
