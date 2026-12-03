import { Link } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { Empty, PageHeader } from '@/components/kit'
import { ApplicationCard } from '@/components/jobs/application-card'
import { normalizeApplication } from '@/components/jobs/utils'
import { feed as feedApi } from '@/lib/api/endpoints'
import { items } from '@/lib/api/normalize'
import { useAsync } from '@/lib/async'

// The seeker's applications (GET /applications/me), newest first
export default function SeekerApplications() {
  const state = useAsync(async () => items(await feedApi.myApplications())
    .map(normalizeApplication)
    .filter(a => a.id)
    .sort((x, y) => String(y.submittedAt || '').localeCompare(String(x.submittedAt || ''))), [])

  return (
    <div className='grid gap-8'>
      <PageHeader title='طلبات التوظيف' description='تظهر هنا حالة كل طلب قدّمته كما تحدّثها الشركة.' />
      <AsyncState
        state={state}
        loadingLabel='جارٍ تحميل طلباتك'
        empty={(
          <Empty>
            لم تقدّم على أي وظيفة بعد. ابدأ من الوظائف المرتبة حسب توافقها معك.
            <Link to='/jobs' className='mt-3 flex min-h-10 items-center justify-center gap-1 font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272]'>
              عرض الوظائف
              <ChevronLeft className='size-4' aria-hidden='true' />
            </Link>
          </Empty>
        )}
      >
        {list => (
          <ul className='grid gap-5'>
            {list.map(a => <ApplicationCard key={a.id} application={a} />)}
          </ul>
        )}
      </AsyncState>
    </div>
  )
}
