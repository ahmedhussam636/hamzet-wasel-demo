import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { RequestForm } from '@/components/auth/forgot-password/request-form'
import { ResetForm } from '@/components/auth/forgot-password/reset-form'
import { useToast } from '@/components/toast'

export default function ForgotPassword() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')

  const onDone = () => {
    toast('تم تغيير كلمة المرور. سجّل الدخول بكلمة المرور الجديدة')
    navigate('/login')
  }

  return (
    <div className='flex min-h-screen flex-col bg-white'>
      <header className='flex items-center justify-between border-b border-[#172B2C]/10 px-4 py-3 sm:px-8'>
        <Logo />
        <Link to='/login' className='inline-flex min-h-10 items-center gap-1 text-[14px] font-medium text-[#174B4E]'>
          <ChevronRight className='size-4' aria-hidden='true' />العودة للدخول
        </Link>
      </header>
      <main className='mx-auto w-full max-w-[460px] px-4 pb-32 pt-12 sm:pt-20'>
        <h1 className='text-[30px] font-semibold'>{step === 1 ? 'استعادة كلمة المرور' : 'تعيين كلمة مرور جديدة'}</h1>
        {step === 1
          ? <RequestForm email={email} onEmail={setEmail} onSent={() => setStep(2)} />
          : <ResetForm email={email} onDone={onDone} onChangeEmail={() => setStep(1)} />}
      </main>
    </div>
  )
}
