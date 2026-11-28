import { Link } from 'react-router-dom'
import { APPLICATION_STATUS, WORK_ARRANGEMENTS } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Alert, Empty, PageHeader, ProgressBar, Tag, cardClass } from '@/components/kit'

const STEPS = ['submitted', 'under_review', 'interview', 'accepted']

export default function SeekerApplications() {
  const { db, me } = useStore()
  const mine = db.applications.filter(a => a.applicant_id === me.user_id)

  return (
    <div className='grid gap-6'>
      <PageHeader title='طلبات التوظيف' description='حالة كل طلب كما تحدثها الشركة لحظياً' />
      {mine.length === 0 && (
        <Empty>
          لم تقدم على أي وظيفة بعد.{' '}
          <Link to='/jobs' className='font-medium text-[#174B4E] underline underline-offset-4'>تصفح الوظائف المناسبة</Link>
        </Empty>
      )}
      <ul className='grid gap-4'>
        {mine.map(a => {
          const job = db.jobs.find(j => j.job_id === a.job_id)
          const org = db.organizations.find(o => o.organization_id === job.organization_id)
          const at = STEPS.indexOf(a.status)
          const pct = at >= 0 ? ((at + 1) / STEPS.length) * 100 : 0
          return (
            <li key={a.application_id} className={`${cardClass} grid gap-4 p-6`}>
              <div className='flex flex-wrap items-start justify-between gap-4'>
                <div>
                  <h2 className='text-[18px] font-semibold text-[#172B2C]'>{job.title}</h2>
                  <p className='text-[14px] text-[#595959]'>
                    {org.name} · {WORK_ARRANGEMENTS[job.work_arrangement]} · قدمت في <bdi className='tabular-nums'>{a.submitted_at}</bdi>
                  </p>
                </div>
                <Tag tone={a.status === 'rejected' ? 'warn' : 'ok'}>{APPLICATION_STATUS[a.status]}</Tag>
              </div>

              {a.status === 'rejected' ? (
                <Alert tone='warning' title='تم إغلاق الطلب'>لم يتم اختيار الطلب لهذه المرحلة. يمكنك التقديم على فرص أخرى تناسب ملفك.</Alert>
              ) : (
                <div className='grid gap-3 rounded-xl border border-[#172B2C]/12 bg-white p-4'>
                  <ProgressBar label='تقدم طلب التوظيف' value={pct} />
                  <ol className='grid grid-cols-4 gap-2 text-center text-[12px]' aria-label='مراحل الطلب'>
                    {STEPS.map((s, i) => (
                      <li key={s} aria-current={i === at ? 'step' : undefined} className={i <= at ? 'font-semibold text-[#174B4E]' : 'text-[#595959]'}>
                        {APPLICATION_STATUS[s]}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              <p className='text-[14px] text-[#595959]'>
                {a.voluntarily_shared_needs ? `احتياجات شاركتها طوعاً مع الشركة: ${a.voluntarily_shared_needs}` : 'لم تشارك أي احتياجات مع الشركة'}
              </p>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
