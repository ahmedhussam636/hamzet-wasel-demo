import { panelClass, cardClass } from '@/components/kit'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import { APPLICATION_STATUS } from '@/lib/constants'
import { prettyDate } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { SETTABLE_STATUSES } from './utils'

// One applicant with the status select. Only what the applicant chose to share is shown.
export function ApplicantRow({ app, pending, onStatus }) {
  const selectId = `st-${app.id}`
  return (
    <li className={`${cardClass} grid gap-4 p-5 sm:grid-cols-[1fr_auto] sm:items-start`}>
      <div className='grid min-w-0 gap-3'>
        <div>
          <p className='text-[17px] font-semibold text-[#172B2C]'>{app.name}</p>
          {app.submittedAt && <p className='text-[13px] text-[#595959]'>تقدم في <bdi className='tabular-nums'>{prettyDate(app.submittedAt)}</bdi></p>}
        </div>
        {app.text && <p className='whitespace-pre-line text-[15px] leading-[1.7] text-[#172B2C]'>{app.text}</p>}
        <div className={cn('rounded-xl px-4 py-3', app.sharedNeeds ? panelClass : 'border border-dashed border-[#172B2C]/16')}>
          <p className='text-[13px] text-[#595959]'>احتياجات شاركها المتقدم</p>
          <p className={cn('mt-0.5 text-[15px] leading-[1.7]', app.sharedNeeds ? 'text-[#172B2C]' : 'text-[#595959]')}>
            {app.sharedNeeds || 'لم يشارك أي احتياجات'}
          </p>
        </div>
      </div>
      <Field className='w-auto gap-1.5'>
        <FieldLabel htmlFor={selectId} className='text-[13px] font-normal text-[#595959]'>حالة الطلب</FieldLabel>
        <NativeSelect
          id={selectId}
          value={app.status}
          disabled={pending}
          aria-busy={pending || undefined}
          onChange={e => onStatus(e.target.value)}
          wrapperClassName='sm:w-44'
        >
          {!SETTABLE_STATUSES.includes(app.status) && (
            <option value={app.status} disabled>{APPLICATION_STATUS[app.status] || app.status}</option>
          )}
          {SETTABLE_STATUSES.map(k => <option key={k} value={k}>{APPLICATION_STATUS[k]}</option>)}
        </NativeSelect>
      </Field>
    </li>
  )
}
