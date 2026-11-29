import { useState } from 'react'
import { BadgeCheck, Plus } from 'lucide-react'
import { DIRECTORY_ITEM_TYPES } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Empty, PageHeader, Tag, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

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
  const myInquiries = db.inquiries.filter(i => i.sender_id === me.user_id)

  return (
    <div className='grid gap-8'>
      <PageHeader title='دليل الجمعيات والخدمات' description='الجمعيات المعتمدة وخدماتها وبرامجها وفعالياتها، مع إمكانية إرسال استفسار مباشر' />

      <input type='search' placeholder='بحث في الخدمات والبرامج' value={query} onChange={e => setQuery(e.target.value)} className={cn(fieldClass, 'max-w-md')} />

      <div className='grid gap-4 md:grid-cols-2'>
        {items.length === 0 && <Empty>لا توجد خدمات تطابق البحث</Empty>}
        {items.map(it => {
          const org = approvedAssocs.find(a => a.organization_id === it.organization_id)
          const isOpen = openItem === it.item_id
          return (
            <article key={it.item_id} className={`${cardClass} grid gap-3 p-6`}>
              <div className='flex items-start justify-between gap-3'>
                <div>
                  <Tag tone='info'>{DIRECTORY_ITEM_TYPES[it.item_type]}</Tag>
                  <h2 className='mt-2 text-lg font-medium'>{it.title}</h2>
                  <p className='text-[14px] text-muted-foreground'>{org.name} · {org.city}</p>
                </div>
              </div>
              <p className='text-[15px]'>{it.description}</p>
              <div className='pt-2'>
                <Button variant={isOpen ? 'outline' : 'default'} size='sm' onClick={() => setOpenItem(isOpen ? null : it.item_id)}>
                  {isOpen ? 'إلغاء' : 'إرسال استفسار'}
                </Button>
              </div>
              {isOpen && (
                <form
                  className='grid gap-2.5 rounded-xl border border-[#172B2C]/14 bg-white p-4'
                  onSubmit={e => {
                    e.preventDefault()
                    if (!subject.trim() || !body.trim()) return
                    sendInquiry(org.organization_id, it.item_id, me.user_id, subject.trim(), body.trim())
                    toast('تم إرسال استفسارك إلى الجمعية بنجاح')
                    setSubject(''); setBody(''); setOpenItem(null)
                  }}
                >
                  <input placeholder='عنوان الاستفسار' value={subject} onChange={e => setSubject(e.target.value)} className={fieldClass} required />
                  <textarea rows={2} placeholder='نص الاستفسار' value={body} onChange={e => setBody(e.target.value)} className={fieldClass} required />
                  <Button type='submit' size='sm'>إرسال</Button>
                </form>
              )}
            </article>
          )
        })}
      </div>

      {myInquiries.length > 0 && (
        <section className='grid gap-3'>
          <h2 className='text-lg font-medium'>استفساراتي</h2>
          {myInquiries.map(inq => (
            <div key={inq.inquiry_id} className={`${cardClass} grid gap-2 p-5`}>
              <div className='flex items-center justify-between'>
                <p className='font-medium'>{inq.subject}</p>
                <Tag tone={inq.status === 'replied' ? 'ok' : 'plain'}>{inq.status === 'replied' ? 'تم الرد' : 'بانتظار الرد'}</Tag>
              </div>
              {inq.messages.map(m => (
                <p key={m.message_id} className='text-[14px] text-muted-foreground'>• {m.body}</p>
              ))}
            </div>
          ))}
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

  return (
    <div className='grid gap-8'>
      <PageHeader
        title={org.name}
        description={
          <span className='flex items-center gap-2'>
            <BadgeCheck className='size-4 text-primary' />
            {org.approval_status === 'approved' ? 'جمعية معتمدة وتظهر في الدليل العام' : 'قيد مراجعة الإدارة — لن تظهر في الدليل قبل الاعتماد'}
          </span>
        }
        action={!creating && org.approval_status === 'approved' && <Button onClick={() => setCreating(true)}><Plus className='size-4' /> إضافة خدمة أو فعالية</Button>}
      />

      {creating && (
        <form
          className={`${cardClass} grid gap-4 p-6`}
          onSubmit={e => {
            e.preventDefault()
            if (!form.title.trim()) return
            publishDirectoryItem({ ...form, organization_id: org.organization_id, starts_at: new Date().toISOString().slice(0, 10) })
            toast('تم النشر في دليل الجمعيات بنجاح')
            setForm({ item_type: 'service', title: '', description: '' }); setCreating(false)
          }}
        >
          <div className='grid gap-3 sm:grid-cols-2'>
            <select value={form.item_type} onChange={e => setForm(f => ({ ...f, item_type: e.target.value }))} className={fieldClass}>
              {Object.entries(DIRECTORY_ITEM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input placeholder='العنوان' value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className={fieldClass} required />
          </div>
          <textarea rows={2} placeholder='الوصف' value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className={fieldClass} required />
          <div className='flex gap-2'>
            <Button type='submit'>نشر في الدليل</Button>
            <Button type='button' variant='ghost' onClick={() => setCreating(false)}>إلغاء</Button>
          </div>
        </form>
      )}

      <div className='grid gap-6 lg:grid-cols-2'>
        <section className='grid content-start gap-3'>
          <h2 className='text-lg font-medium'>الخدمات والبرامج والفعاليات ({items.length})</h2>
          {items.map(it => (
            <div key={it.item_id} className={`${cardClass} p-5`}>
              <Tag tone='info'>{DIRECTORY_ITEM_TYPES[it.item_type]}</Tag>
              <h3 className='mt-2 font-medium'>{it.title}</h3>
              <p className='mt-1 text-[14px] text-muted-foreground'>{it.description}</p>
            </div>
          ))}
        </section>

        <section className='grid content-start gap-3'>
          <h2 className='text-lg font-medium'>الاستفسارات الواردة ({inquiries.length})</h2>
          {inquiries.length === 0 && <Empty>لا توجد استفسارات حالياً</Empty>}
          {inquiries.map(inq => (
            <div key={inq.inquiry_id} className={`${cardClass} grid gap-3 p-5`}>
              <div className='flex items-center justify-between'>
                <p className='font-medium'>{inq.subject}</p>
                <Tag tone={inq.status === 'replied' ? 'ok' : 'warn'}>{inq.status === 'replied' ? 'تم الرد' : 'جديد'}</Tag>
              </div>
              {inq.messages.map(m => <p key={m.message_id} className='text-[14px]'>• {m.body}</p>)}
              <form
                className='flex gap-2'
                onSubmit={e => {
                  e.preventDefault()
                  const txt = (reply[inq.inquiry_id] || '').trim()
                  if (!txt) return
                  replyInquiry(inq.inquiry_id, me.user_id, txt)
                  toast('تم إرسال الرد على الاستفسار بنجاح')
                  setReply(r => ({ ...r, [inq.inquiry_id]: '' }))
                }}
              >
                <input placeholder='اكتب رداً' value={reply[inq.inquiry_id] || ''} onChange={e => setReply(r => ({ ...r, [inq.inquiry_id]: e.target.value }))} className={cn(fieldClass, 'min-w-0 flex-1')} />
                <Button type='submit' size='sm'>رد</Button>
              </form>
            </div>
          ))}
        </section>
      </div>
    </div>
  )
}
