import { FeedbackForm } from './feedback-form'
import { SafetyReport } from './safety-report'

// Below the chat: rating once the help is completed, and the safety report at any time
export function ChatActions({ requestId, completed }) {
  return (
    <section className='grid gap-4 rounded-2xl border border-[#172B2C]/12 bg-white p-5 sm:p-6' aria-label='التقييم والإبلاغ'>
      {completed
        ? <FeedbackForm requestId={requestId} />
        : <p className='text-[14px] leading-[1.6] text-[#595959]'>يمكنك تقييم المساعدة بعد إنهاء الطلب</p>}
      <SafetyReport requestId={requestId} />
    </section>
  )
}
