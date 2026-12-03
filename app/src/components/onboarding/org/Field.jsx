// Label + control + inline error; the control gets aria wiring through errProps(id, error)
export function Field({ id, label, error, className = 'grid min-w-0 gap-1.5', children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className='text-[15px] font-medium'>{label}</label>
      {children}
      {error && <p id={`${id}-error`} className='text-[13px] text-[#D93E39]'>{error}</p>}
    </div>
  )
}

export function StepHeading({ title, children }) {
  return (
    <div>
      <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>{title}</h1>
      {children && <p className='mt-2 max-w-[52ch] text-[16px] leading-[1.7] text-[#595959]'>{children}</p>}
    </div>
  )
}
