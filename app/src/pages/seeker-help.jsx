import { help } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { PageHeader } from '@/components/kit'
import { NewRequestForm } from '@/components/help/new-request-form'
import { RequestCard } from '@/components/help/request-card'
import { toRequest } from '@/components/help/utils'

// The disabled user's help requests: GET /help/requests/mine (cancelled ones are hidden)
export default function SeekerHelp() {
  const state = useAsync(async () => items(await help.mine()).map(toRequest).filter(r => r.id && r.status !== 'cancelled'), [])

  return (
    <div className='grid gap-8'>
      <PageHeader
        title='طلبات المساعدة'
        description='انشر ما تحتاجه، ثم اختر متطوعاً من العروض المرتبة حسب توافقها مع طلبك. تُفتح المحادثة بعد أن يؤكد المتطوع مشاركته'
      />
      <div className='grid items-start gap-8 lg:grid-cols-[340px_minmax(0,1fr)]'>
        <NewRequestForm onCreated={state.reload} />
        <section className='grid min-w-0 content-start gap-6' aria-label='طلباتك'>
          <AsyncState
            state={state}
            loadingLabel='جاري تحميل طلباتك'
            empty='لم تنشر أي طلب مساعدة بعد. اكتب ما تحتاجه في النموذج وانشره، وستظهر هنا عروض المتطوعين'
          >
            {list => list.map(r => <RequestCard key={r.id} request={r} onChanged={state.reload} />)}
          </AsyncState>
        </section>
      </div>
    </div>
  )
}
