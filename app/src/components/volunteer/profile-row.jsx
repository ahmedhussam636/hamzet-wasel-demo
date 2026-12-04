export function ProfileRow({ label, children }) {
  return (
    <div className='flex items-baseline justify-between gap-3 border-b border-ink/10 py-2.5 last:border-b-0'>
      <dt className='shrink-0 text-[14px] text-ink-muted'>{label}</dt>
      <dd className='text-end text-[14px] font-medium text-ink'>{children}</dd>
    </div>
  )
}
