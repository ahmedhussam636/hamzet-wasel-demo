import { useState } from 'react'
import { BadgeCheck, Clock, Plus } from 'lucide-react'
import { PageHeader } from '@/components/kit'
import { AsyncState, ErrorBlock } from '@/components/async-state'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { AssociationListing } from '@/components/directory/AssociationListing'
import { DirectoryFilters } from '@/components/directory/DirectoryFilters'
import { InquiryList } from '@/components/directory/InquiryList'
import { NewItemForm } from '@/components/directory/NewItemForm'
import { OrgGroupCard } from '@/components/directory/OrgGroupCard'
import { groupByOrg, inquiryId, normItem, normOrg, replaceIn, useDebounced } from '@/components/directory/utils'
import { association, directory } from '@/lib/api/endpoints'
import { items as listOf, pick } from '@/lib/api/normalize'
import { useAction, useAsync } from '@/lib/async'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

// After a message is accepted: merge the returned inquiry, or reload when the server sent nothing usable
function mergeInquiry(state, res) {
  if (res.data && typeof res.data === 'object' && inquiryId(res.data)) state.setData(d => replaceIn(d, res.data, inquiryId))
  else state.reload()
}

// Seekers: GET /directory/items (approved associations only), POST /directory/items/{id}/inquiries,
// GET /directory/inquiries?received=false, POST /directory/inquiries/{id}/messages
export function Directory() {
  const { me } = useStore()
  const { run, isPending } = useAction()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const q = useDebounced(query.trim())
  const list = useAsync(signal => directory.items({ q: q || undefined, type: type || undefined, page: 1, pageSize: 50 }, { signal }), [q, type])
  const inquiries = useAsync(() => directory.inquiries(false), [])

  const inquire = async (item, subject, body) => {
    const res = await run(`inq:${item.id}`, () => directory.startInquiry(item.id, subject, body), { success: `أُرسل استفسارك إلى ${item.orgName}` })
    if (res.ok) mergeInquiry(inquiries, res)
    return res.ok
  }
  const followUp = async (inq, body) => {
    const res = await run(`msg:${inq.id}`, () => directory.inquiryMessage(inq.id, body), { success: 'أُرسلت رسالتك' })
    if (res.ok) mergeInquiry(inquiries, res)
    return res.ok
  }

  const filtered = q || type
  return (
    <div className='grid gap-10'>
      <PageHeader title='دليل الجمعيات والخدمات' description='خدمات وبرامج وفعاليات تقدمها جمعيات اعتمدتها الإدارة، ويمكنك سؤال أي جمعية مباشرة من هنا' />

      <div className='grid gap-6' aria-busy={list.loading || undefined}>
        <DirectoryFilters query={query} onQuery={setQuery} type={type} onType={setType} />
        <AsyncState
          state={list}
          loadingLabel='جاري تحميل الدليل'
          isEmpty={d => listOf(d).length === 0}
          empty={filtered
            ? `لا توجد خدمات تطابق ${q ? `«${q}»` : 'هذا النوع'}، جرّب كلمة أخرى أو امسح البحث لعرض كل الخدمات`
            : 'لا توجد خدمات منشورة في الدليل حاليا، عد لاحقا لترى ما تضيفه الجمعيات'}
        >
          {data => groupByOrg(listOf(data).map(normItem)).map(group => (
            <OrgGroupCard key={group.id} group={group} isPending={isPending} onInquire={inquire} />
          ))}
        </AsyncState>
      </div>

      <InquiryList id='my-inq' title='استفساراتي' state={inquiries} side='sender' meId={me?.user_id} empty='لم ترسل أي استفسار بعد' hideWhenEmpty isPending={isPending} onSend={followUp} />
    </div>
  )
}

// Associations: GET /association/me, GET+POST /association/items, GET /association/inquiries,
// POST /association/inquiries/{id}/reply
export function AssociationDashboard() {
  const { me } = useStore()
  const { run, isPending } = useAction()
  const orgState = useAsync(() => association.me(), [])
  const items = useAsync(() => association.items(), [])
  const inquiries = useAsync(() => association.inquiries(), [])
  const [creating, setCreating] = useState(false)
  const org = normOrg(orgState.data, me)
  const loaded = orgState.data !== undefined
  const approved = loaded && org.approvalStatus === 'approved'

  const create = async body => {
    const res = await run('create-item', () => association.createItem(body), { success: 'نُشرت في دليل الجمعيات' })
    if (!res.ok) return false
    const idOf = x => String(pick(x, 'itemId', 'item_id', 'id') ?? '')
    if (res.data && typeof res.data === 'object' && idOf(res.data)) items.setData(d => replaceIn(d, res.data, idOf))
    else items.reload()
    setCreating(false)
    return true
  }
  const reply = async (inq, body) => {
    const res = await run(`msg:${inq.id}`, () => association.reply(inq.id, body), { success: `أُرسل ردك إلى ${inq.senderName}` })
    if (res.ok) mergeInquiry(inquiries, res)
    return res.ok
  }

  const status = !loaded
    ? (orgState.loading ? 'جاري التحقق من حالة اعتماد الجمعية…' : '')
    : approved
      ? 'جمعية معتمدة، وتظهر خدماتها في دليل الجمعيات'
      : org.approvalStatus === 'rejected'
        ? 'لم تعتمد الإدارة الجمعية بعد المراجعة، راجع بياناتك ومستنداتك من الإعدادات'
        : 'جمعيتك قيد مراجعة الإدارة، ولن تظهر في الدليل قبل الاعتماد'

  return (
    <div className='grid gap-10'>
      <PageHeader
        title={org.name}
        description={status && (
          <span className={cn('flex items-center gap-2', loaded && !approved && 'text-[#C8401A]')}>
            {approved
              ? <BadgeCheck className='size-4 shrink-0 text-[#174B4E]' strokeWidth={1.75} aria-hidden='true' />
              : !loaded
                ? <Spinner className='size-4 shrink-0 text-[#174B4E]' aria-hidden='true' />
                : <Clock className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />}
            {status}
          </span>
        )}
        action={!creating && approved && <Button size='lg' className='h-10 px-4 text-[15px]' onClick={() => setCreating(true)}><Plus className='size-4' />إضافة إلى الدليل</Button>}
      />

      {orgState.error && <ErrorBlock error={orgState.error} onRetry={orgState.reload} title='تعذر تحميل بيانات الجمعية' />}

      {creating && <NewItemForm pending={isPending('create-item')} onCreate={create} onCancel={() => setCreating(false)} />}

      <div className='grid items-start gap-8 lg:grid-cols-[3fr_2fr]'>
        <AssociationListing state={items} org={org} approved={approved} />
        <InquiryList
          id='inq-h'
          title='الاستفسارات الواردة'
          state={inquiries}
          side='receiver'
          meId={me?.user_id}
          empty='لا توجد استفسارات بعد، وستصلك هنا أسئلة الباحثين عن خدماتك'
          isPending={isPending}
          onSend={reply}
        />
      </div>
    </div>
  )
}
