import { Tag } from '@/components/kit'
import { STATUS_LABELS, statusTone } from './utils'

export function ChatHeader({ otherName, topic, description, status }) {
  return (
    <header className='border-b border-[#172B2C]/10 px-5 py-4 sm:px-6'>
      <div className='flex flex-wrap items-center gap-2'>
        <h1 id='chat-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{otherName}</h1>
        {status && <Tag tone={statusTone(status)}>{STATUS_LABELS[status] || status}</Tag>}
      </div>
      {topic && <p className='mt-0.5 text-[14px] font-medium text-[#174B4E]'>{topic}</p>}
      {description && <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>{description}</p>}
    </header>
  )
}
