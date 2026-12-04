export function ToolHeader({ id, icon: Icon, title, purpose }) {
  return (
    <header className='flex items-start gap-3.5'>
      <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint text-brand'>
        <Icon className='size-5' aria-hidden='true' />
      </span>
      <div className='min-w-0'>
        <h2 id={id} className='text-[20px] font-semibold leading-[1.4] text-ink'>{title}</h2>
        <p className='mt-1 text-[15px] leading-[1.7] text-ink-muted'>{purpose}</p>
      </div>
    </header>
  )
}
