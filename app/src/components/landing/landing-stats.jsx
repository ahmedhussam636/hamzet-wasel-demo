import { RefreshCw } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'

// Public numbers at the foot of the hero band. Quiet on purpose: one line, and a failed load only offers a retry.
export function LandingStats({ state }) {
  const { data, loading, error, reload } = state
  const row = 'flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-white/20 pt-6 text-[14px] text-[#E3EFEF]'

  if (data === undefined && loading) {
    return (
      <p role='status' className={row}>
        <Spinner className='size-4 text-white' aria-hidden='true' />
        جاري تحميل أرقام المنصة
      </p>
    )
  }
  if (data === undefined && error) {
    return (
      <div className={row}>
        <span>تعذر تحميل أرقام المنصة الآن.</span>
        <button type='button' onClick={reload} className='inline-flex min-h-10 items-center gap-1.5 font-medium text-white underline underline-offset-4'>
          <RefreshCw className='size-3.5' aria-hidden='true' />
          إعادة المحاولة
        </button>
      </div>
    )
  }
  if (!data?.length) return null

  return (
    <dl className='grid grid-cols-2 gap-x-8 gap-y-5 border-t border-white/20 pt-6 sm:flex sm:flex-wrap sm:gap-x-12'>
      {data.map(st => (
        <div key={st.key} className='flex flex-col-reverse gap-0.5'>
          <dt className='text-[14px] text-[#E3EFEF]'>{st.label}</dt>
          <dd className='text-[24px] font-semibold tabular-nums'>{st.value.toLocaleString('ar-EG')}</dd>
        </div>
      ))}
    </dl>
  )
}
