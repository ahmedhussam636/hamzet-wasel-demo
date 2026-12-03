import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { linkButton } from './utils'

// Shown once the volunteer confirmed: open the chat or mark the help as done
export function ActiveHelpPanel({ requestId, volunteerName, completing, onComplete }) {
  return (
    <section className='grid gap-4 rounded-xl bg-[#E3EFEF] p-4 sm:p-5' aria-label='المساعدة جارية'>
      <div>
        <p className='text-[15px] font-semibold text-[#172B2C]'>أكد {volunteerName || 'المتطوع'} المشاركة</p>
        <p className='mt-0.5 text-[14px] leading-[1.6] text-[#172B2C]'>المحادثة مفتوحة لكما فقط. عند انتهاء المساعدة أنهِ الطلب لتقييمها</p>
      </div>
      <div className='flex flex-wrap gap-2'>
        <Link to={`/chat/${encodeURIComponent(requestId)}`} className={linkButton}>
          <MessageCircle className='size-[18px]' strokeWidth={1.75} aria-hidden='true' />
          فتح المحادثة
        </Link>
        <Button variant='outline' size='lg' disabled={completing} onClick={onComplete}>
          {completing ? 'جارٍ الإنهاء…' : 'إنهاء المساعدة'}
        </Button>
      </div>
    </section>
  )
}
