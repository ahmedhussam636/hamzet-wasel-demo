import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Bottom bar of the wizard. While on the last (done) step it shows the two exits instead.
export function WizardNav({ done, onBack, nextLabel, busy, busyLabel, homeLabel, onHome, onSettings, exitDisabled }) {
  if (done) {
    return (
      <div className='mt-8 flex items-center justify-between border-t border-[#172B2C]/12 pt-5'>
        <Button type='button' variant='ghost' disabled={exitDisabled} onClick={onHome}>{homeLabel}</Button>
        <Button type='button' size='lg' disabled={exitDisabled} onClick={onSettings}>
          إكمال إعدادات الحساب
          <ChevronLeft className='size-4' />
        </Button>
      </div>
    )
  }
  return (
    <div className='mt-8 flex items-center justify-between border-t border-[#172B2C]/12 pt-5'>
      <Button type='button' variant='outline' disabled={busy} onClick={onBack}>
        <ChevronRight className='size-4' />
        السابق
      </Button>
      <Button type='submit' disabled={busy} aria-busy={busy || undefined}>
        {busy ? busyLabel : nextLabel}
        {!busy && <ChevronLeft className='size-4' />}
      </Button>
    </div>
  )
}
