import { ChevronLeft, ShieldCheck } from 'lucide-react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { stepTitle } from './utils'

// Step 4: what the verification steps ask for
export function StepVerifyIntro({ onStart }) {
  return (
    <div className='grid justify-items-center gap-5 py-6 text-center'>
      <div className='flex size-16 items-center justify-center rounded-2xl bg-[#E3EFEF] text-[#174B4E]' aria-hidden='true'>
        <ShieldCheck className='size-9' strokeWidth={1.75} />
      </div>
      <div>
        <h1 className={stepTitle}>التحقق من الهوية</h1>
        <p className='mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#595959]'>
          لضمان أمان وسلامة المجتمع، نحتاج إلى التحقق من هويتك قبل تفعيل الحساب.
        </p>
      </div>
      <Alert tone='info' className='w-full text-start'>
        تشمل الخطوات التالية: رمز تحقق (OTP)، صورة البطاقة الشخصية، روابط التواصل، صورة للوجه، واختيار موعد مقابلة قصيرة.
      </Alert>
      <Button type='button' size='lg' onClick={onStart}>
        بدء التحقق
        <ChevronLeft className='size-4' aria-hidden='true' />
      </Button>
    </div>
  )
}
