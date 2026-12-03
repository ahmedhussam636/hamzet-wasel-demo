import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PhraseButton } from './phrase-button'

export function CustomPhraseRow({ phrase, active, deleting, onPick, onDelete }) {
  return (
    <li className='flex items-center gap-2'>
      <PhraseButton text={phrase.text} active={active} onPick={onPick} className='flex-1' />
      <Button
        type='button'
        size='icon'
        variant='ghost'
        aria-label={`حذف العبارة: ${phrase.text}`}
        disabled={deleting}
        onClick={() => onDelete(phrase)}
        className='text-[#D93E39] hover:bg-[#D93E39]/10'
      >
        <Trash2 className='size-4' aria-hidden='true' />
      </Button>
    </li>
  )
}
