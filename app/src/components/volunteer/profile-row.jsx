export function ProfileRow({ label, children }) {
  return (
    <div className='flex items-baseline justify-between gap-3 border-b border-[#172B2C]/10 py-2.5 last:border-b-0'>
      <dt className='shrink-0 text-[14px] text-[#595959]'>{label}</dt>
      <dd className='text-end text-[14px] font-medium text-[#172B2C]'>{children}</dd>
    </div>
  )
}
