import { cn } from '@/lib/utils'

const BASE = import.meta.env.BASE_URL

const Logo = ({ className, light, stacked = false }) => {
  if (stacked) {
    return (
      <div className={cn('flex items-center', className)}>
        <img src={`${BASE}logo.png`} alt='همزة وصل — الاختلاف يجمعنا، والتعاون يقوّينا' className='h-20 w-auto object-contain' />
      </div>
    )
  }
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <img src={`${BASE}logo-icon.png`} alt='' aria-hidden='true' className='h-8 w-auto object-contain' />
      <span className={cn('text-[18px] font-semibold tracking-normal', light ? 'text-white' : 'text-[#174B4E]')}>
        همزة وصل
      </span>
    </div>
  )
}

export default Logo
