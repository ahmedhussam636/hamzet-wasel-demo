import { useState } from 'react'
import { Copy } from 'lucide-react'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'

// Shown once, right after the server issues them; never stored anywhere
export function RecoveryCodes({ codes, onDone }) {
  const { toast } = useToast()
  const [copied, setCopied] = useState(false)
  // On failure an error toast shows and the codes stay visible to copy by hand
  const copy = async e => {
    if (await toast.copy(codes.join('\n'), e.currentTarget, { success: 'تم النسخ' })) setCopied(true)
  }
  return (
    <div role='region' aria-label='رموز الاسترداد' className='grid gap-3 rounded-xl border border-[#174B4E]/25 bg-[#F4F9F9] p-4'>
      <p className='text-[14px] font-semibold text-[#174B4E]'>رموز الاسترداد (احفظها في مكان آمن الآن، لن نعرضها مرة أخرى):</p>
      <div dir='ltr' className='grid grid-cols-2 gap-2 sm:grid-cols-4'>
        {codes.map(c => (
          <code key={c} className='rounded-lg bg-white px-2.5 py-1.5 text-center text-[13px] font-medium text-[#172B2C]'>{c}</code>
        ))}
      </div>
      <div className='flex flex-wrap gap-2'>
        <Button type='button' variant='outline' size='sm' onClick={copy}>
          <Copy className='size-3.5' aria-hidden='true' />
          {copied ? 'تم النسخ' : 'نسخ الرموز'}
        </Button>
        <Button type='button' size='sm' onClick={onDone}>حفظتها، أخفِ الرموز</Button>
      </div>
    </div>
  )
}
