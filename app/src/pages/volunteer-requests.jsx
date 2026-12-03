import { useCallback, useState } from 'react'
import { useStore } from '@/lib/store'
import { help, volunteer } from '@/lib/api/endpoints'
import { useAction, useAsync } from '@/lib/async'
import { pick } from '@/lib/api/normalize'
import { PageHeader } from '@/components/kit'
import { useToast } from '@/components/toast'
import { useMyHelp } from '@/components/volunteer/hooks'
import { MyHelpSections } from '@/components/volunteer/my-help-sections'
import { OpenRequestsSection } from '@/components/volunteer/open-requests-section'
import { ProfileCard } from '@/components/volunteer/profile-card'
import { TrainingQuiz } from '@/components/volunteer/training-quiz'
import { trainingPassed } from '@/components/volunteer/utils'

export default function VolunteerRequests() {
  const { me } = useStore()
  const { toast } = useToast()
  const { run, isPending } = useAction()
  const [matchOnly, setMatchOnly] = useState(true)
  const [quizDone, setQuizDone] = useState(false)

  const profile = useAsync(() => volunteer.profile(), [])
  const vm = useAsync(() => volunteer.me(), [])
  const passed = trainingPassed(vm.data)
  const needsTraining = !quizDone && vm.data !== undefined && passed !== true
  const quiz = useAsync(() => volunteer.quiz(), [], { enabled: needsTraining })
  const mine = useMyHelp(me?.user_id)
  const open = useAsync(() => help.open({ matchMyProfile: matchOnly }), [matchOnly])

  const pendingOf = useCallback(
    id => ['confirm', 'decline', 'start'].find(kind => isPending(`${kind}:${id}`)) || null,
    [isPending],
  )
  const isOfferPending = useCallback(id => isPending(`offer:${id}`), [isPending])
  const reloadMine = mine.reload
  const reloadOpen = open.reload

  const sendOffer = async (request, message) => {
    const res = await run(`offer:${request.requestId}`, () => help.offer(request.requestId, message), {
      success: 'تم إرسال العرض لصاحب الطلب',
    })
    if (res.ok) {
      open.setData(d => (d && Array.isArray(d.items)
        ? { ...d, items: d.items.map(r => (r.requestId === request.requestId ? { ...r, hasOffered: true } : r)) }
        : d))
      reloadMine()
    }
    return res.ok
  }

  const respond = async (request, accept) => {
    const res = await run(`${accept ? 'confirm' : 'decline'}:${request.requestId}`, () => (accept ? help.confirm(request.requestId) : help.decline(request.requestId)), {
      success: accept ? 'تم تأكيد المشاركة وفتح المحادثة' : 'تم الاعتذار عن الطلب',
    })
    if (res.ok) { reloadMine(); reloadOpen() }
  }

  const start = async request => {
    const res = await run(`start:${request.requestId}`, () => help.start(request.requestId), { success: 'بدأت المساعدة، بالتوفيق' })
    if (res.ok) reloadMine()
  }

  const onTrainingPassed = () => {
    toast('تم إرسال الإجابات واجتياز الاختبار التوعوي')
    setQuizDone(true)
    vm.reload()
    reloadOpen()
  }

  return (
    <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_280px]'>
      <ProfileCard state={profile} days={pick(vm.data, 'days', 'availability_days', 'availabilityDays')} />

      <div className='grid min-w-0 content-start gap-10'>
        <PageHeader
          title='طلبات المساعدة'
          description='الطلبات التي تناسب مهاراتك ومنطقتك أولاً. قدّم عرضاً على ما يناسبك، ثم أكد مشاركتك إذا اختارك صاحب الطلب'
        />

        {needsTraining && <TrainingQuiz state={quiz} onPassed={onTrainingPassed} />}

        <MyHelpSections state={mine} pendingOf={pendingOf} onRespond={respond} onStart={start} />

        <OpenRequestsSection
          state={open}
          matchOnly={matchOnly}
          onMatchOnlyChange={setMatchOnly}
          isOfferPending={isOfferPending}
          onOffer={sendOffer}
        />
      </div>
    </div>
  )
}
