import { Check, Globe, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'
import { StepHeading } from './step-heading'

const OPTIONS = [
  { id: 'online_only', title: 'أونلاين فقط (Online Only)', desc: 'تقديم المساعدة عن بُعد عبر المكالمات الصوتية أو مكالمات الفيديو والشرح.', icon: Globe },
  { id: 'online_and_field', title: 'أونلاين وأوفلاين (Online & Offline)', desc: 'تقديم المساعدة ميدانياً وعن بُعد، مع تحديد نطاق الموقع الجغرافي من البداية حتى النهاية.', icon: MapPin },
]

// Step 2: online only, or online and in the field
export function StepHelpMode({ value, onChange }) {
  return (
    <div className='grid gap-5'>
      <StepHeading title='تحديد نوع المساعدة'>اختر الطريقة التي تفضل تقديم المساعدة بها للمستفيدين.</StepHeading>
      <div className='grid gap-3.5'>
        {OPTIONS.map(opt => {
          const Icon = opt.icon
          const selected = value === opt.id
          return (
            <button
              key={opt.id}
              type='button'
              aria-pressed={selected}
              onClick={() => onChange(opt.id)}
              className={cn(
                'flex w-full items-center justify-between gap-4 rounded-2xl border bg-white px-5 py-4 text-start transition-colors',
                selected ? 'border-[#174B4E] bg-[#F4F9F9] ring-1 ring-[#174B4E]' : 'border-[#172B2C]/14 hover:border-[#174B4E]/50',
              )}
            >
              <div className='flex items-start gap-3.5'>
                <span
                  aria-hidden='true'
                  className={cn(
                    'mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
                    selected ? 'border-[#174B4E] bg-[#174B4E] text-white' : 'border-[#172B2C]/25 bg-white',
                  )}
                >
                  {selected && <Check className='size-3.5' strokeWidth={2.8} />}
                </span>
                <div>
                  <span className='block text-[16px] font-semibold text-[#172B2C]'>{opt.title}</span>
                  <span className='mt-1 block text-[13px] leading-relaxed text-[#595959]'>{opt.desc}</span>
                </div>
              </div>
              <span className='flex size-12 shrink-0 items-center justify-center rounded-xl bg-[#E3EFEF] text-[#174B4E]' aria-hidden='true'>
                <Icon className='size-6' strokeWidth={1.75} />
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
