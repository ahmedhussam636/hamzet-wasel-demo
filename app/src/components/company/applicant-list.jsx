import { AsyncState } from '@/components/async-state'
import { company as companyApi } from '@/lib/api/endpoints'
import { items } from '@/lib/api/normalize'
import { useAction, useAsync } from '@/lib/async'
import { APPLICATION_STATUS } from '@/lib/constants'
import { ApplicantRow } from './applicant-row'
import { normalizeApplicant } from './utils'

// Applicants of one job (GET /company/jobs/{id}/applications). A status change shows at once
// and goes back to the previous value if PATCH /company/applications/{id}/status fails.
export function ApplicantList({ jobId }) {
  const state = useAsync(
    async () => items(await companyApi.applications(jobId)).map(normalizeApplicant).filter(a => a.id),
    [jobId],
  )
  const { run, isPending } = useAction()

  const setStatus = async (app, status) => {
    if (status === app.status || isPending(app.id)) return
    const patch = value => state.setData(list => (list || []).map(a => (a.id === app.id ? { ...a, status: value } : a)))
    patch(status)
    const res = await run(app.id, () => companyApi.setApplicationStatus(app.id, status), {
      success: `تغيرت حالة طلب ${app.name} إلى «${APPLICATION_STATUS[status] || status}»`,
    })
    if (!res.ok) patch(app.status)
  }

  const count = state.data?.length
  return (
    <div className='grid gap-3'>
      <h3 className='text-[17px] font-semibold text-[#172B2C]'>
        المتقدمون {count !== undefined && <span className='font-normal tabular-nums text-[#595959]'>({count})</span>}
      </h3>
      <AsyncState state={state} loadingLabel='جارٍ تحميل المتقدمين' empty='لا يوجد متقدمون لهذه الوظيفة بعد، وستظهر الطلبات هنا فور وصولها'>
        {apps => (
          <ul className='grid gap-3'>
            {apps.map(a => (
              <ApplicantRow key={a.id} app={a} pending={isPending(a.id)} onStatus={s => setStatus(a, s)} />
            ))}
          </ul>
        )}
      </AsyncState>
    </div>
  )
}
