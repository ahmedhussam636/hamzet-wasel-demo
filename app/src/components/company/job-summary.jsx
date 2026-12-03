import { useState } from 'react'
import { Archive, Check, Lock, Pencil } from 'lucide-react'
import { Tag, cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { useLookups } from '@/lib/lookups'
import { JOB_STATUS_LABELS, isOpenJob } from './utils'

// Selected job: terms, accommodations, and edit / close actions (closing asks for a second click)
export function JobSummary({ job, archiving, onEdit, onArchive }) {
  const { accName, skillName } = useLookups()
  const [confirming, setConfirming] = useState(false)
  const open = isOpenJob(job)
  const terms = [EMPLOYMENT_TYPES[job.employmentType] || job.employmentType, WORK_ARRANGEMENTS[job.workArrangement] || job.workArrangement].filter(Boolean).join('، ')
  const skills = job.skills.map(s => (s && typeof s === 'object' ? s.name || skillName(s.skillId) : skillName(s))).filter(Boolean)

  return (
    <div className={`${cardClass} grid gap-5 p-6`}>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h2 id='job-title' className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{job.title}</h2>
          <p className='mt-1 text-[14px] text-[#595959]'>{terms}{job.location && <> في {job.location}</>}</p>
        </div>
        {!open && <Tag>{JOB_STATUS_LABELS[job.status] || job.status}</Tag>}
      </div>

      {job.accommodations.length > 0 && (
        <div>
          <h3 className='text-[14px] font-medium text-[#595959]'>التسهيلات التي توفرها الوظيفة</h3>
          <ul className='mt-3 grid gap-2 sm:grid-cols-2'>
            {job.accommodations.map(a => (
              <li key={String(a)} className='flex items-start gap-2 text-[15px] text-[#172B2C]'>
                <Check className='mt-1 size-4 shrink-0 text-[#174B4E]' strokeWidth={2.2} aria-hidden='true' />
                {accName(a)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {skills.length > 0 && (
        <div>
          <h3 className='text-[14px] font-medium text-[#595959]'>المهارات المطلوبة</h3>
          <ul className='mt-2 flex flex-wrap gap-2'>
            {skills.map(s => <li key={s}><Tag>{s}</Tag></li>)}
          </ul>
        </div>
      )}

      <p className='flex items-start gap-2 border-t border-[#172B2C]/10 pt-4 text-[14px] leading-[1.7] text-[#595959]'>
        <Lock className='mt-1 size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />
        ترى فقط ما اختار المتقدم مشاركته من احتياجات، ولا تظهر للشركات بيانات الإعاقة المسجلة في ملفه
      </p>

      {open && (
        <div className='flex flex-wrap items-center gap-2'>
          <Button type='button' variant='outline' className='h-10 px-4' onClick={onEdit} disabled={archiving}>
            <Pencil className='size-4' aria-hidden='true' /> تعديل
          </Button>
          {confirming ? (
            <>
              <Button type='button' variant='destructive' className='h-10 px-4' disabled={archiving} onClick={async () => { await onArchive(); setConfirming(false) }}>
                {archiving ? 'جارٍ الإغلاق…' : 'تأكيد إغلاق الوظيفة'}
              </Button>
              <Button type='button' variant='ghost' className='h-10 px-4' disabled={archiving} onClick={() => setConfirming(false)}>تراجع</Button>
            </>
          ) : (
            <Button type='button' variant='ghost' className='h-10 px-4' onClick={() => setConfirming(true)}>
              <Archive className='size-4' aria-hidden='true' /> إغلاق الوظيفة
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
