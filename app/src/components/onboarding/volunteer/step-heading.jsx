import { stepLead, stepTitle } from './utils'

export function StepHeading({ title, children, aside }) {
  return (
    <div className='flex flex-wrap items-start justify-between gap-2'>
      <div>
        <h1 className={stepTitle}>{title}</h1>
        {children && <p className={stepLead}>{children}</p>}
      </div>
      {aside}
    </div>
  )
}
