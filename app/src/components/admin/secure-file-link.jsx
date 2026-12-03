import { ExternalLink } from 'lucide-react'
import { safeUrl } from '@/lib/api/client'

// Opens a short-lived signed file URL from the server in a new tab; unsafe URLs are not rendered
export function SecureFileLink({ url, children }) {
  const href = safeUrl(url)
  if (!href) return <span className='text-[14px] text-[#595959]'>{children} (غير متاح)</span>
  return (
    <a
      href={href}
      target='_blank'
      rel='noopener noreferrer'
      className='inline-flex items-center gap-1.5 text-[14px] font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]'
    >
      {children}
      <ExternalLink className='size-3.5' aria-hidden='true' />
      <span className='sr-only'>(يفتح في نافذة جديدة)</span>
    </a>
  )
}
