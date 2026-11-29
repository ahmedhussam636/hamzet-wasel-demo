import { useState } from 'react'
import { useStore } from '@/lib/store'
import { Alert, Empty, PageHeader, Pagination, PopUp, Tag, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const ACTION_LABEL = {
  approve_organization: 'اعتماد جهة',
  review_organization: 'مراجعة جهة',
  verify_volunteer: 'مراجعة توثيق متطوع',
  resolve_report: 'معالجة بلاغ سلامة',
  suspend_user: 'تعليق حساب مخالف',
}

const OUTCOME_LABEL = {
  approved: 'معتمد',
  rejected: 'مرفوض',
  verified: 'موثق',
}

const AUDIT_PER_PAGE = 5

export default function AdminDashboard() {
  const { db, me, searchQuery, reviewOrganization, verifyVolunteer, resolveSafetyReport } = useStore()
  const { toast } = useToast()
  const [resText, setResText] = useState({})
  const [suspendTarget, setSuspendTarget] = useState(null)
  const [auditPage, setAuditPage] = useState(1)

  const userName = uid => db.users.find(u => u.user_id === uid)?.display_name ?? uid
  const orgName = oid => db.organizations.find(o => o.organization_id === oid)?.name ?? oid
  const targetLabel = (type, id) => {
    if (type === 'organization') return `جهة: ${orgName(id)}`
    if (type === 'volunteer') return `متطوع: ${userName(id)}`
    if (type === 'safety_report') return `بلاغ سلامة (${id})`
    return `${type} (${id})`
  }
  const q = searchQuery.trim()

  const pendingOrgs = db.organizations.filter(o => o.approval_status === 'pending')
  const pendingVols = Object.entries(db.volunteers).filter(([, v]) => v.verification_status === 'pending')
  const openReports = db.safetyReports.filter(r => r.status === 'open')

  const filteredAudits = db.audits.filter(
    a => !q || (ACTION_LABEL[a.action] || a.action).includes(q) || targetLabel(a.target_type, a.target_id).includes(q),
  )
  const totalAuditPages = Math.max(1, Math.ceil(filteredAudits.length / AUDIT_PER_PAGE))
  const safeAuditPage = Math.min(auditPage, totalAuditPages)
  const pagedAudits = filteredAudits.slice((safeAuditPage - 1) * AUDIT_PER_PAGE, safeAuditPage * AUDIT_PER_PAGE)

  return (
    <div className='grid gap-8'>
      <PageHeader title='لوحة تحكم الإدارة' description='اعتماد الشركات والجمعيات، توثيق المتطوعين، معالجة بلاغات السلامة، وسجل التدقيق الزمني' />

      <div className='grid gap-4 sm:grid-cols-3'>
        <div className={`${cardClass} p-5`}>
          <p className='text-[14px] text-[#595959]'>جهات تنتظر الاعتماد</p>
          <p className='mt-1 text-2xl font-semibold tabular-nums text-[#172B2C]'>{pendingOrgs.length}</p>
        </div>
        <div className={`${cardClass} p-5`}>
          <p className='text-[14px] text-[#595959]'>متطوعون قيد التوثيق</p>
          <p className='mt-1 text-2xl font-semibold tabular-nums text-[#172B2C]'>{pendingVols.length}</p>
        </div>
        <div className={`${cardClass} p-5`}>
          <p className='text-[14px] text-[#595959]'>بلاغات سلامة مفتوحة</p>
          <p className='mt-1 text-2xl font-semibold tabular-nums text-[#D93E39]'>{openReports.length}</p>
        </div>
      </div>

      {/* 1. Organizations approval */}
      <section className='grid gap-3'>
        <h2 className='text-[18px] font-semibold text-[#172B2C]'>اعتماد الشركات والجمعيات</h2>
        <div className='grid gap-3 md:grid-cols-2'>
          {db.organizations
            .filter(o => !q || o.name.includes(q) || o.city.includes(q))
            .map(o => (
              <div key={o.organization_id} className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>
                <div>
                  <p className='font-semibold text-[#172B2C]'>{o.name}</p>
                  <p className='text-[13px] text-[#595959]'>{o.organization_type === 'company' ? 'شركة' : 'جمعية'} · {o.city}</p>
                </div>
                <div className='flex items-center gap-2'>
                  <Tag tone={o.approval_status === 'approved' ? 'ok' : o.approval_status === 'rejected' ? 'warn' : 'info'}>
                    {o.approval_status === 'approved' ? 'معتمد' : o.approval_status === 'rejected' ? 'مرفوض' : 'قيد المراجعة'}
                  </Tag>
                  {o.approval_status === 'pending' && (
                    <>
                      <Button size='sm' onClick={() => { reviewOrganization(me.user_id, o.organization_id, 'approved'); toast(`تم اعتماد ${o.name}`) }}>اعتماد</Button>
                      <Button size='sm' variant='outline' onClick={() => { reviewOrganization(me.user_id, o.organization_id, 'rejected'); toast(`تم رفض ${o.name}`, 'info') }}>رفض</Button>
                    </>
                  )}
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* 2. Volunteer verification */}
      <section className='grid gap-3'>
        <h2 className='text-[18px] font-semibold text-[#172B2C]'>تحقق المتطوعين</h2>
        {pendingVols.length === 0 && <Alert tone='success'>جميع المتطوعين الحاليين تمت مراجعتهم وتوثيقهم.</Alert>}
        <div className='grid gap-3 md:grid-cols-2'>
          {pendingVols.map(([uid, v]) => (
            <div key={uid} className={`${cardClass} flex flex-wrap items-center justify-between gap-4 p-5`}>
              <div>
                <p className='font-semibold text-[#172B2C]'>{userName(uid)}</p>
                <p className='text-[13px] text-[#595959]'>{v.service_area} · الاختبار التوعوي: {v.training_passed ? 'ناجح' : 'لم يُكمل'}</p>
              </div>
              <div className='flex gap-2'>
                <Button size='sm' onClick={() => { verifyVolunteer(me.user_id, uid, 'verified'); toast(`تم توثيق المتطوع ${userName(uid)}`) }}>توثيق</Button>
                <Button size='sm' variant='outline' onClick={() => { verifyVolunteer(me.user_id, uid, 'rejected'); toast(`تم رفض توثيق ${userName(uid)}`, 'info') }}>رفض</Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Safety reports */}
      <section className='grid gap-3'>
        <h2 className='text-[18px] font-semibold text-[#172B2C]'>بلاغات السلامة</h2>
        {db.safetyReports.length === 0 && <Empty>لا توجد بلاغات سلامة مسجلة</Empty>}
        {db.safetyReports.map(r => (
          <div key={r.report_id} className={`${cardClass} grid gap-3 p-5`}>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <p className='font-semibold text-[#172B2C]'>
                بلاغ ضد {userName(r.reported_user_id)}{' '}
                <span className='text-[13px] font-normal text-[#595959]'>· من {userName(r.reporter_id)} · <bdi className='tabular-nums'>{r.created_at}</bdi></span>
              </p>
              <Tag tone={r.status === 'resolved' ? 'ok' : 'warn'}>{r.status === 'resolved' ? 'تمت المعالجة' : 'مفتوح'}</Tag>
            </div>
            <p className='text-[15px] text-[#172B2C]'>{r.description}</p>
            {r.status === 'open' ? (
              <div className='flex flex-wrap gap-2'>
                <input
                  placeholder='قرار المعالجة'
                  value={resText[r.report_id] || ''}
                  onChange={e => setResText(s => ({ ...s, [r.report_id]: e.target.value }))}
                  className={cn(fieldClass, 'w-auto min-w-[200px] flex-1')}
                />
                <Button
                  size='sm'
                  onClick={() => {
                    resolveSafetyReport(me.user_id, r.report_id, resText[r.report_id] || 'تحذير وإغلاق', false)
                    toast('تم إغلاق البلاغ وتسجيله في سجل التدقيق')
                  }}
                >
                  إغلاق البلاغ
                </Button>
                <Button
                  size='sm'
                  variant='destructive'
                  onClick={() => setSuspendTarget(r)}
                >
                  تعليق الحساب المخالف
                </Button>
              </div>
            ) : (
              <Alert tone='success'>القرار: {r.resolution} (<bdi className='tabular-nums'>{r.resolved_at}</bdi>)</Alert>
            )}
          </div>
        ))}
      </section>

      {/* 4. ADMIN_AUDIT Timeline with Pagination */}
      <section className='grid gap-3'>
        <h2 className='text-[18px] font-semibold text-[#172B2C]'>سجل التدقيق الزمني (ADMIN_AUDIT)</h2>
        <div className={`${cardClass} p-6`}>
          {filteredAudits.length === 0 ? (
            <Empty>لا توجد أحداث مطابقة في سجل التدقيق</Empty>
          ) : (
            <>
              <ol className='relative grid gap-5 border-s border-[#172B2C]/18 ps-6'>
                {pagedAudits.map(a => {
                  const isWarn = a.action === 'suspend_user' || a.outcome === 'rejected'
                  return (
                    <li key={a.audit_id} className='relative'>
                      <span
                        className={cn(
                          'absolute -start-[29px] top-1.5 size-2.5 rounded-full ring-4 ring-[#FBF6F2]',
                          isWarn ? 'bg-[#D93E39]' : 'bg-[#174B4E]',
                        )}
                        aria-hidden='true'
                      />
                      <div className='flex flex-wrap items-baseline justify-between gap-2'>
                        <p className='text-[15px] font-semibold text-[#172B2C]'>
                          {ACTION_LABEL[a.action] || a.action}
                          <span className='font-normal text-[#595959]'> · {targetLabel(a.target_type, a.target_id)}</span>
                        </p>
                        <time className='text-[13px] tabular-nums text-[#595959]'>{a.occurred_at}</time>
                      </div>
                      <p className='mt-1 text-[13px] text-[#595959]'>
                        بواسطة: {userName(a.actor_user_id)} · النتيجة:{' '}
                        <span className={cn('font-semibold', isWarn ? 'text-[#D93E39]' : 'text-[#174B4E]')}>
                          {OUTCOME_LABEL[a.outcome] || a.outcome}
                        </span>
                      </p>
                    </li>
                  )
                })}
              </ol>
              <Pagination page={safeAuditPage} totalPages={totalAuditPages} onChange={setAuditPage} className='mt-5' />
            </>
          )}
        </div>
      </section>

      {/* PopUp confirmation before suspending an account */}
      <PopUp
        open={!!suspendTarget}
        onClose={() => setSuspendTarget(null)}
        title='تأكيد تعليق الحساب المخالف؟'
        description={suspendTarget ? `سيتم تعليق حساب «${userName(suspendTarget.reported_user_id)}» فوراً ومنعه من تسجيل الدخول، مع تسجيل القرار في سجل التدقيق.` : ''}
        actions={
          <>
            <Button
              variant='destructive'
              onClick={() => {
                resolveSafetyReport(me.user_id, suspendTarget.report_id, resText[suspendTarget.report_id] || 'تعليق فوري للحساب', true)
                toast(`تم تعليق حساب ${userName(suspendTarget.reported_user_id)}`, 'error')
                setSuspendTarget(null)
              }}
            >
              تأكيد التعليق الفوري
            </Button>
            <Button variant='outline' onClick={() => setSuspendTarget(null)}>إلغاء</Button>
          </>
        }
      />
    </div>
  )
}
