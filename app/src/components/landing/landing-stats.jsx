import { RefreshCw } from 'lucide-react'
import { Loader } from '@/components/kit'

// Public numbers under the hero. Quiet on purpose: a failed load only offers a retry.
export function LandingStats({ state }) {
  const { data, loading, error, reload } = state

  if (data === undefined && loading) {
    return (
      <p role='status' className='mt-4 flex items-center gap-2 border-t border-[#172B2C]/10 pt-6 text-[14px] text-[#595959]'>
        <Loader size='sm' className='text-[#174B4E]' label='جاري تحميل الأرقام' />
        جاري تحميل أرقام المنصة
      </p>
    )
  }
  if (data === undefined && error) {
    return (
      <div className='mt-4 flex flex-wrap items-center gap-3 border-t border-[#172B2C]/10 pt-6 text-[14px] text-[#595959]'>
        <span>تعذر تحميل أرقام المنصة الآن.</span>
        <button type='button' onClick={reload} className='inline-flex min-h-10 items-center gap-1.5 font-medium text-[#174B4E] underline underline-offset-4'>
          <RefreshCw className='size-3.5' aria-hidden='true' />
          إعادة المحاولة
        </button>
      </div>
    )
  }
  if (!data?.length) return null

  return (
    <dl className='mt-4 grid gap-4 border-t border-[#172B2C]/10 pt-6 sm:grid-cols-2 lg:grid-cols-4'>
      {data.map(st => (
        <div key={st.key} className='rounded-2xl bg-white p-4'>
          <dt className='text-[13px] text-[#595959]'>{st.label}</dt>
          <dd className='mt-1 text-[26px] font-semibold tabular-nums text-[#174B4E]'>{st.value.toLocaleString('ar-EG')}</dd>
        </div>
      ))}
    </dl>
  )
}
