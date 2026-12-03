import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { Empty, PageHeader } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { ApplicantList } from '@/components/company/applicant-list'
import { CompanyJobList } from '@/components/company/company-job-list'
import { JobForm } from '@/components/company/job-form'
import { JobSummary } from '@/components/company/job-summary'
import { OrgStatus } from '@/components/company/org-status'
import { normalizeCompanyJob } from '@/components/company/utils'
import { company as companyApi, organization as organizationApi } from '@/lib/api/endpoints'
import { items, pick } from '@/lib/api/normalize'
import { useAction, useAsync } from '@/lib/async'
import { useStore } from '@/lib/store'

// Company workspace: approval status, its jobs, the applicants of the selected job,
// and the create / edit job form.
export default function CompanyJobs() {
  const { me } = useStore()
  const orgState = useAsync(() => companyApi.me(), [])
  const status = pick(orgState.data, 'approvalStatus', 'approval_status')
  const approved = status === 'approved'
  const review = useAsync(
    () => organizationApi.reviewStatus().catch(() => null),
    [status],
    { enabled: !!orgState.data && !approved },
  )
  const jobsState = useAsync(async () => items(await companyApi.jobs()).map(normalizeCompanyJob).filter(j => j.id), [])
  const { run, isPending } = useAction()

  const [selectedId, setSelectedId] = useState(null)
  const [mode, setMode] = useState(null) // 'create' | 'edit' | null
  const jobs = jobsState.data || []
  const job = jobs.find(j => j.id === selectedId) || jobs[0] || null

  const onSaved = saved => {
    setMode(null)
    if (!saved) return
    jobsState.setData(list => {
      const rest = (list || []).filter(j => j.id !== saved.id)
      return [saved, ...rest]
    })
    setSelectedId(saved.id)
    jobsState.reload()
  }

  const archive = async () => {
    if (!job) return
    const res = await run(`archive-${job.id}`, () => companyApi.archiveJob(job.id), { success: 'أُغلقت الوظيفة ولم تعد ظاهرة للباحثين' })
    if (res.ok) {
      jobsState.setData(list => (list || []).map(j => (j.id === job.id ? { ...j, status: 'closed' } : j)))
      jobsState.reload()
    }
  }

  const header = (
    <PageHeader
      title={pick(orgState.data, 'name') || me?.display_name || 'ملف الشركة'}
      description={orgState.data ? <OrgStatus status={status} review={review.data} /> : undefined}
      action={!mode && approved && (
        <Button size='lg' className='h-10 px-4 text-[15px]' onClick={() => setMode('create')}>
          <Plus className='size-4' aria-hidden='true' />نشر وظيفة
        </Button>
      )}
    />
  )

  return (
    <div className='grid gap-8'>
      {header}
      <AsyncState state={orgState} rows={1} loadingLabel='جارٍ تحميل ملف الشركة' errorTitle='تعذر تحميل ملف الشركة' isEmpty={() => false}>
        {() => null}
      </AsyncState>

      {mode === 'create' && <JobForm onDone={onSaved} />}
      {mode === 'edit' && job && <JobForm key={job.id} job={job} onDone={onSaved} />}

      <div className='grid items-start gap-6 lg:grid-cols-[300px_1fr]'>
        <CompanyJobList state={jobsState} selectedId={job?.id} onSelect={id => { setSelectedId(id); setMode(m => (m === 'edit' ? null : m)) }} />
        {job ? (
          <section aria-labelledby='job-title' className='grid gap-6'>
            <JobSummary job={job} archiving={isPending(`archive-${job.id}`)} onEdit={() => setMode('edit')} onArchive={archive} />
            <ApplicantList key={job.id} jobId={job.id} />
          </section>
        ) : (
          jobsState.data && <Empty>اختر وظيفة من القائمة لعرض المتقدمين لها</Empty>
        )}
      </div>
    </div>
  )
}
