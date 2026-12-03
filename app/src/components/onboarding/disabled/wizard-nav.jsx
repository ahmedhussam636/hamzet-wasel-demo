import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DONE_STEP } from './constants'

const NEXT_LABEL = { 3: 'إرسال رمز التحقق', 4: 'تأكيد وإنشاء الحساب' }

export function WizardNav({ step, busy, onBack, onNext, onJobs, onSettings }) {
  if (step === DONE_STEP) {
    return (
      <div className='mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/12 pt-6'>
        <Button type='button' variant='outline' size='lg' onClick={onJobs}>عرض الوظائف</Button>
        <Button type='button' size='lg' onClick={onSettings}>
          إكمال ملفك
          <ChevronLeft className='size-4' aria-hidden='true' />
        </Button>
      </div>
    )
  }
  return (
    <div className='mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/12 pt-6'>
      <Button type='button' variant='outline' size='lg' disabled={busy} onClick={onBack}>
        <ChevronRight className='size-4' aria-hidden='true' />
        {step === 1 ? 'تغيير نوع الحساب' : 'السابق'}
      </Button>
      <Button type='button' size='lg' loading={busy} onClick={onNext}>
        {busy ? 'جارٍ التنفيذ…' : NEXT_LABEL[step] || 'متابعة'}
        {!busy && <ChevronLeft className='size-4' aria-hidden='true' />}
      </Button>
    </div>
  )
}
