import { CheckCircle2, ChevronLeft } from 'lucide-react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { useLookups } from '@/lib/lookups'
import { useVerificationUploads } from './hooks'
import { PendingUploads } from './pending-uploads'
import { stepTitle, timeLabel } from './utils'

// Account created and signed in; finishes the identity uploads that need a verified e-mail
export function DoneScreen({ form, result, onGo }) {
  const { dayName } = useLookups()
  const uploads = useVerificationUploads(form, result)
  const waiting = uploads.pending.length > 0
  return (
    <div className='enter grid justify-items-center gap-4 py-6 text-center'>
      <div className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]' aria-hidden='true'>
        <CheckCircle2 className='size-8' strokeWidth={1.75} />
      </div>
      <div>
        <h1 className={stepTitle}>تم إنشاء حسابك</h1>
        <p className='mt-2 max-w-md text-[16px] leading-[1.7] text-[#595959]'>
          أهلاً بك يا {form.fullName.trim()}، الموعد المفضل للمقابلة يوم <strong>{dayName(form.interviewDay)}</strong> الساعة <strong>{timeLabel(form.interviewTime)}</strong>.
        </p>
      </div>
      <Alert tone='info' className='w-full text-start'>
        حسابك الآن <strong>قيد المراجعة</strong> من قِبل فريق الإدارة حتى إتمام المقابلة الشخصية.
      </Alert>
      <PendingUploads uploads={uploads} email={form.email.trim()} />
      {waiting && <p className='text-[13px] text-[#595959]'>لا تغلق هذه الصفحة قبل إرسال الصور، فهي محفوظة هنا فقط.</p>}
      <div className='mt-4 flex flex-wrap justify-center gap-3'>
        <Button type='button' size='lg' variant={waiting ? 'outline' : 'default'} onClick={() => onGo('/volunteer')}>
          الانتقال إلى لوحة المتطوع
          <ChevronLeft className='size-4' aria-hidden='true' />
        </Button>
      </div>
    </div>
  )
}
