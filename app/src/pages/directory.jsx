import { useState } from 'react'
import { BadgeCheck, Clock, MapPin, Plus, Search } from 'lucide-react'
import { DIRECTORY_ITEM_TYPES } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Empty, PageHeader, cardClass, fieldClass, panelClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const labelClass = 'text-[14px] font-medium text-[#172B2C]'

function TypeLabel({ type }) {
  return <span className='inline-flex items-center rounded-md bg-[#E3EFEF] px-2 py-0.5 text-[13px] font-medium text-[#174B4E]'>{DIRECTORY_ITEM_TYPES[type]}</span>
}

function InquiryStatus({ replied, waitingLabel, attention }) {
  if (replied) return <span className='text-[13px] font-medium text-[#174B4E]'>تم الرد</span>
  return (
    <span className={cn('inline-flex items-center rounded-md px-2 py-0.5 text-[13px] font-medium', attention ? 'bg-[#F9EAE5] text-[#8A3F24]' : 'bg-[#172B2C]/5 text-[#595959]')}>
      {waitingLabel}
    </span>
  )
}

function Thread({ messages, mineId, otherLabel }) {
  return (
    <ul className='grid gap-2'>
      {messages.map(m => (
        <li key={m.message_id} className={cn('rounded-xl px-4 py-2.5', m.sender_id === mineId ? 'bg-[#E3EFEF]/60' : panelClass)}>
          <p className='text-[13px] text-[#595959]'>{m.sender_id === mineId ? 'أنت' : otherLabel}</p>
          <p className='text-[15px] leading-[1.7] text-[#172B2C]'>{m.body}</p>
        </li>
      ))}
    </ul>
  )
}

function AssocHeader({ org, as: Heading = 'h2' }) {
  return (
    <header className='grid gap-1 border-b border-[#172B2C]/10 p-6'>
      <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
        <Heading id={`org-${org.organization_id}`} className='text-[20px] font-semibold text-[#172B2C]'>{org.name}</Heading>
        {org.approval_status === 'approved' && (
          <span className='inline-flex items-center gap-1 text-[13px] text-[#174B4E]'>
            <BadgeCheck className='size-4' strokeWidth={1.75} aria-hidden='true' />
            معتمدة من الإدارة
          </span>
        )}
      </div>
      <p className='flex items-center gap-1.5 text-[14px] text-[#595959]'>
        <MapPin className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />
        {org.city}، {org.field}
      </p>
      {org.description && <p className='mt-1 max-w-[65ch] text-[15px] leading-[1.7] text-[#172B2C]'>{org.description}</p>}
    </header>
  )
}

export function Directory() {
  const { db, me, sendInquiry } = useStore()
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [openItem, setOpenItem] = useState(null)
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')

  // Directory listing requires association approval (uc03)
  const approvedAssocs = db.organizations.filter(o => o.organization_type === 'association' && o.approval_status === 'approved')
  const items = db.directoryItems.filter(it =>
    approvedAssocs.some(a => a.organization_id === it.organization_id)
    && (it.title + it.description).includes(query.trim()),
  )
  const groups = approvedAssocs
    .map(org => ({ org, items: items.filter(it => it.organization_id === org.organization_id) }))
    .filter(g => g.items.length > 0)
  const myInquiries = db.inquiries.filter(i => i.sender_id === me.user_id)

  return (
    <div className='grid gap-10'>
      <PageHeader title='دليل الجمعيات والخدمات' description='خدمات وبرامج وفعاليات تقدمها جمعيات اعتمدتها الإدارة، ويمكنك سؤال أي جمعية مباشرة من هنا' />

      <div className='grid gap-6'>
        <div className='relative max-w-md'>
          <label htmlFor='dir-search' className='sr-only'>بحث في الخدمات والبرامج</label>
          <Search className='pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-[#595959]' aria-hidden='true' />
          <input id='dir-search' type='search' placeholder='ابحث عن خدمة أو برنامج' value={query} onChange={e => setQuery(e.target.value)} className={cn(fieldClass, 'min-h-11 ps-10')} />
        </div>

        {groups.length === 0 && (
          <Empty>
            {query.trim()
              ? `لا توجد خدمات تطابق «${query.trim()}»، جرّب كلمة أخرى أو امسح البحث لعرض كل الخدمات`
              : 'لا توجد خدمات منشورة في الدليل حاليا، عد لاحقا لترى ما تضيفه الجمعيات'}
          </Empty>
        )}

        {groups.map(({ org, items: orgItems }) => (
          <article key={org.organization_id} aria-labelledby={`org-${org.organization_id}`} className={`${cardClass} overflow-hidden`}>
            <AssocHeader org={org} />

            <ul className='divide-y divide-[#172B2C]/10'>
              {orgItems.map(it => {
                const isOpen = openItem === it.item_id
                return (
                  <li key={it.item_id} className='grid gap-3 p-6'>
                    <div className='flex flex-wrap items-start justify-between gap-4'>
                      <div className='grid min-w-0 max-w-[65ch] gap-1.5'>
                        <div className='flex flex-wrap items-center gap-2'>
                          <TypeLabel type={it.item_type} />
                          {it.item_type !== 'service' && it.starts_at && (
                            <span className='text-[13px] text-[#595959]'>يبدأ في <bdi className='tabular-nums'>{it.starts_at}</bdi></span>
                          )}
                        </div>
                        <h3 className='text-[17px] font-semibold leading-[1.5] text-[#172B2C]'>{it.title}</h3>
                        <p className='text-[15px] leading-[1.7] text-[#595959]'>{it.description}</p>
                      </div>
                      {!isOpen && (
                        <Button variant='outline' className='h-10 px-4 text-[14px]' onClick={() => { setOpenItem(it.item_id) }}>
                          اسأل الجمعية
                        </Button>
                      )}
                    </div>
                    {isOpen && (
                      <form
                        className={`${panelClass} enter grid gap-3 p-5`}
                        aria-label={`استفسار عن ${it.title}`}
                        onSubmit={e => {
                          e.preventDefault()
                          if (!subject.trim() || !body.trim()) return
                          sendInquiry(org.organization_id, it.item_id, me.user_id, subject.trim(), body.trim())
                          toast(`أُرسل استفسارك إلى ${org.name}`)
                          setSubject(''); setBody(''); setOpenItem(null)
                        }}
                      >
                        <div className='grid gap-2'>
                          <label htmlFor={`sub-${it.item_id}`} className={labelClass}>عنوان الاستفسار</label>
                          <input id={`sub-${it.item_id}`} placeholder='مثال: مواعيد التسجيل' value={subject} onChange={e => setSubject(e.target.value)} className={cn(fieldClass, 'min-h-10')} required />
                        </div>
                        <div className='grid gap-2'>
                          <label htmlFor={`body-${it.item_id}`} className={labelClass}>سؤالك</label>
                          <textarea id={`body-${it.item_id}`} rows={3} placeholder='اكتب ما تريد معرفته عن هذه الخدمة' value={body} onChange={e => setBody(e.target.value)} className={fieldClass} required />
                        </div>
                        <div className='flex gap-2'>
                          <Button type='submit' className='h-10 px-4 text-[14px]'>إرسال الاستفسار</Button>
                          <Button type='button' variant='ghost' className='h-10 px-4 text-[14px]' onClick={() => setOpenItem(null)}>إلغاء</Button>
                        </div>
                      </form>
                    )}
                  </li>
                )
              })}
            </ul>
          </article>
        ))}
      </div>

      {myInquiries.length > 0 && (
        <section aria-labelledby='my-inq' className='grid gap-4'>
          <h2 id='my-inq' className='text-[20px] font-semibold text-[#172B2C]'>استفساراتي</h2>
          <ul className='grid gap-3'>
            {myInquiries.map(inq => {
              const assoc = db.organizations.find(o => o.organization_id === inq.organization_id)
              return (
                <li key={inq.inquiry_id} className={`${cardClass} grid gap-3 p-5`}>
                  <div className='flex flex-wrap items-start justify-between gap-2'>
                    <div>
                      <p className='text-[17px] font-semibold text-[#172B2C]'>{inq.subject}</p>
                      {assoc && <p className='text-[13px] text-[#595959]'>إلى {assoc.name}</p>}
                    </div>
                    <InquiryStatus replied={inq.status === 'replied'} waitingLabel='بانتظار الرد' />
                  </div>
                  <Thread messages={inq.messages} mineId={me.user_id} otherLabel={assoc?.name ?? 'الجمعية'} />
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

export function AssociationDashboard() {
  const { db, me, publishDirectoryItem, replyInquiry } = useStore()
  const { toast } = useToast()
  const org = db.organizations.find(o => o.owner_user_id === me.user_id)
  const items = db.directoryItems.filter(i => i.organization_id === org.organization_id)
  const inquiries = db.inquiries.filter(i => i.organization_id === org.organization_id)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ item_type: 'service', title: '', description: '' })
  const [reply, setReply] = useState({})
  const approved = org.approval_status === 'approved'
  const userName = uid => db.users.find(u => u.user_id === uid)?.display_name ?? 'السائل'

  return (
    <div className='grid gap-10'>
      <PageHeader
        title={org.name}
        description={
          <span className={cn('flex items-center gap-2', !approved && 'text-[#8A3F24]')}>
            {approved
              ? <BadgeCheck className='size-4 shrink-0 text-[#174B4E]' strokeWidth={1.75} />
              : <Clock className='size-4 shrink-0' strokeWidth={1.75} />}
            {approved ? 'جمعية معتمدة، وتظهر خدماتها في دليل الجمعيات' : 'جمعيتك قيد مراجعة الإدارة، ولن تظهر في الدليل قبل الاعتماد'}
          </span>
        }
        action={!creating && approved && <Button size='lg' className='h-10 px-4 text-[15px]' onClick={() => setCreating(true)}><Plus className='size-4' />إضافة إلى الدليل</Button>}
      />

      {creating && (
        <form
          className={`${cardClass} enter grid gap-5 p-6`}
          aria-labelledby='new-item-title'
          onSubmit={e => {
            e.preventDefault()
            if (!form.title.trim()) return
            publishDirectoryItem({ ...form, organization_id: org.organization_id, starts_at: new Date().toISOString().slice(0, 10) })
            toast('نُشرت في دليل الجمعيات')
            setForm({ item_type: 'service', title: '', description: '' }); setCreating(false)
          }}
        >
          <div>
            <h2 id='new-item-title' className='text-[20px] font-semibold text-[#172B2C]'>إضافة إلى الدليل</h2>
            <p className='mt-1 text-[14px] text-[#595959]'>تظهر الإضافة للباحثين عن الخدمات فور نشرها</p>
          </div>
          <div className='grid gap-4 sm:grid-cols-[200px_1fr]'>
            <div className='grid gap-2'>
              <label htmlFor='it-type' className={labelClass}>النوع</label>
              <select id='it-type' value={form.item_type} onChange={e => setForm(f => ({ ...f, item_type: e.target.value }))} className={cn(fieldClass, 'min-h-10')}>
                {Object.entries(DIRECTORY_ITEM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className='grid gap-2'>
              <label htmlFor='it-title' className={labelClass}>العنوان</label>
              <input id='it-title' placeholder='مثال: دورة مهارات الحاسب' value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={cn(fieldClass, 'min-h-10')} required />
            </div>
          </div>
          <div className='grid gap-2'>
            <label htmlFor='it-desc' className={labelClass}>الوصف</label>
            <textarea id='it-desc' rows={3} placeholder='لمن هذه الخدمة، ومتى وأين تُقدم' value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={fieldClass} required />
          </div>
          <div className='flex gap-2'>
            <Button type='submit' className='h-10 px-4 text-[15px]'>نشر في الدليل</Button>
            <Button type='button' variant='ghost' className='h-10 px-4 text-[15px]' onClick={() => setCreating(false)}>إلغاء</Button>
          </div>
        </form>
      )}

      <div className='grid items-start gap-8 lg:grid-cols-[3fr_2fr]'>
        <section aria-labelledby='listing-h' className='grid gap-4'>
          <div>
            <h2 id='listing-h' className='text-[20px] font-semibold text-[#172B2C]'>ما تعرضه في الدليل <span className='font-normal tabular-nums text-[#595959]'>({items.length})</span></h2>
            <p className='mt-1 text-[14px] text-[#595959]'>هكذا يرى الباحثون خدماتك وبرامجك وفعالياتك</p>
          </div>
          {items.length === 0
            ? <Empty>لم تنشر أي خدمة بعد، اضغط «إضافة إلى الدليل» لتظهر جمعيتك للباحثين</Empty>
            : (
              <div className={`${cardClass} overflow-hidden`}>
                <AssocHeader org={org} as='h3' />
                <ul className='divide-y divide-[#172B2C]/10'>
                {items.map(it => (
                  <li key={it.item_id} className='grid gap-1.5 p-5 sm:px-6'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <TypeLabel type={it.item_type} />
                      {it.item_type !== 'service' && it.starts_at && <span className='text-[13px] text-[#595959]'>يبدأ في <bdi className='tabular-nums'>{it.starts_at}</bdi></span>}
                    </div>
                    <h3 className='text-[17px] font-semibold leading-[1.5] text-[#172B2C]'>{it.title}</h3>
                    <p className='text-[15px] leading-[1.7] text-[#595959]'>{it.description}</p>
                  </li>
                ))}
                </ul>
              </div>
            )}
        </section>

        <section aria-labelledby='inq-h' className='grid gap-4'>
          <h2 id='inq-h' className='text-[20px] font-semibold text-[#172B2C]'>الاستفسارات الواردة <span className='font-normal tabular-nums text-[#595959]'>({inquiries.length})</span></h2>
          {inquiries.length === 0 && <Empty>لا توجد استفسارات بعد، وستصلك هنا أسئلة الباحثين عن خدماتك</Empty>}
          {inquiries.map(inq => {
            const asker = userName(inq.sender_id)
            return (
              <article key={inq.inquiry_id} className={`${cardClass} grid gap-3 p-5`}>
                <div className='flex flex-wrap items-start justify-between gap-2'>
                  <div>
                    <h3 className='text-[17px] font-semibold text-[#172B2C]'>{inq.subject}</h3>
                    <p className='text-[13px] text-[#595959]'>من {asker}</p>
                  </div>
                  <InquiryStatus replied={inq.status === 'replied'} waitingLabel='بانتظار ردك' attention />
                </div>
                <Thread messages={inq.messages} mineId={me.user_id} otherLabel={asker} />
                <form
                  className='flex gap-2'
                  onSubmit={e => {
                    e.preventDefault()
                    const txt = (reply[inq.inquiry_id] || '').trim()
                    if (!txt) return
                    replyInquiry(inq.inquiry_id, me.user_id, txt)
                    toast(`أُرسل ردك إلى ${asker}`)
                    setReply(r => ({ ...r, [inq.inquiry_id]: '' }))
                  }}
                >
                  <label htmlFor={`rep-${inq.inquiry_id}`} className='sr-only'>ردك على {inq.subject}</label>
                  <input id={`rep-${inq.inquiry_id}`} placeholder='اكتب ردك' value={reply[inq.inquiry_id] || ''} onChange={e => setReply(r => ({ ...r, [inq.inquiry_id]: e.target.value }))} className={cn(fieldClass, 'min-h-10 min-w-0 flex-1')} />
                  <Button type='submit' className='h-10 px-4 text-[14px]'>إرسال الرد</Button>
                </form>
              </article>
            )
          })}
        </section>
      </div>
    </div>
  )
}
