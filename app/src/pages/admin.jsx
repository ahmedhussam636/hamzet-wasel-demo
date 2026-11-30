import { useState } from 'react'
import { useStore } from '@/lib/store'
import { Empty, PageHeader, Pagination, PopUp, cardClass, fieldClass } from '@/components/kit'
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

const sectionTitle = 'text-[20px] font-semibold text-[#172B2C]'
const queueRow = 'flex flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-5 sm:px-6'
const actionBtn = 'h-10 px-4 text-[14px]'

function Waiting({ children }) {
  return <span className='inline-flex items-center rounded-md bg-[#FDEDE7] px-2 py-0.5 text-[13px] font-medium text-[#C8401A]'>{children}</span>
}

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
  const waitingTotal = pendingOrgs.length + pendingVols.length + openReports.length

  const visibleOrgs = db.organizations.filter(o => !q || o.name.includes(q) || o.city.includes(q))
  const queuedOrgs = visibleOrgs.filter(o => o.approval_status === 'pending')
  const decidedOrgs = visibleOrgs.filter(o => o.approval_status !== 'pending')

  const filteredAudits = db.audits.filter(
    a => !q || (ACTION_LABEL[a.action] || a.action).includes(q) || targetLabel(a.target_type, a.target_id).includes(q),
  )
  const totalAuditPages = Math.max(1, Math.ceil(filteredAudits.length / AUDIT_PER_PAGE))
  const safeAuditPage = Math.min(auditPage, totalAuditPages)
  const pagedAudits = filteredAudits.slice((safeAuditPage - 1) * AUDIT_PER_PAGE, safeAuditPage * AUDIT_PER_PAGE)

  const counts = [
    { label: 'جهات تنتظر الاعتماد', value: pendingOrgs.length },
    { label: 'متطوعون ينتظرون التوثيق', value: pendingVols.length },
    { label: 'بلاغات سلامة مفتوحة', value: openReports.length, alert: openReports.length > 0 },
  ]

  return (
    <div className='grid gap-10'>
      <PageHeader title='لوحة الإدارة' description='اعتماد الشركات والجمعيات، وتوثيق المتطوعين، ومعالجة بلاغات السلامة، مع سجل لكل قرار' />

      {/* Decision summary: one lead figure, then the breakdown */}
      <section aria-label='ملخص ما ينتظر القرار' className={`${cardClass} grid gap-6 p-6 md:grid-cols-[minmax(0,220px)_1fr] md:items-center`}>
        <div>
          <p className='text-[15px] text-[#595959]'>بانتظار قرارك</p>
          <p className='mt-1 text-[44px] font-semibold leading-none tabular-nums text-[#172B2C]'>{waitingTotal}</p>
        </div>
        <dl className='grid grid-cols-3 gap-4 border-t border-[#172B2C]/10 pt-5 md:border-s md:border-t-0 md:ps-6 md:pt-0'>
          {counts.map(c => (
            <div key={c.label}>
              <dt className='text-[13px] leading-[1.6] text-[#595959] sm:text-[14px]'>{c.label}</dt>
              <dd className={cn('mt-1 text-[20px] font-semibold leading-tight tabular-nums sm:text-[26px]', c.alert ? 'text-[#D93E39]' : 'text-[#172B2C]')}>{c.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 1. Organizations approval */}
      <section aria-labelledby='orgs-h' className='grid gap-4'>
        <h2 id='orgs-h' className={sectionTitle}>اعتماد الشركات والجمعيات</h2>
        {queuedOrgs.length === 0
          ? <p className='text-[15px] text-[#595959]'>{q ? 'لا توجد طلبات اعتماد تطابق البحث' : 'لا توجد طلبات اعتماد جديدة'}</p>
          : (
            <ul className={`${cardClass} divide-y divide-[#172B2C]/10`}>
              {queuedOrgs.map(o => (
                <li key={o.organization_id} className={queueRow}>
                  <div className='grid min-w-0 gap-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <p className='text-[17px] font-semibold text-[#172B2C]'>{o.name}</p>
                      <Waiting>تنتظر الاعتماد</Waiting>
                    </div>
                    <p className='text-[14px] text-[#595959]'>{o.organization_type === 'company' ? 'شركة' : 'جمعية'} في {o.city}، مجال {o.field}</p>
                    {o.description && <p className='text-[15px] leading-[1.7] text-[#172B2C]'>{o.description}</p>}
                  </div>
                  <div className='flex gap-2'>
                    <Button className={actionBtn} onClick={() => { reviewOrganization(me.user_id, o.organization_id, 'approved'); toast(`اعتُمدت ${o.name}`) }}>اعتماد الجهة</Button>
                    <Button variant='outline' className={actionBtn} onClick={() => { reviewOrganization(me.user_id, o.organization_id, 'rejected'); toast(`رُفض طلب ${o.name}`, 'info') }}>رفض الطلب</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

        {decidedOrgs.length > 0 && (
          <div className='grid gap-2'>
            <h3 className='text-[15px] font-medium text-[#595959]'>جهات تمت مراجعتها <span className='tabular-nums'>({decidedOrgs.length})</span></h3>
            <ul className={`${cardClass} divide-y divide-[#172B2C]/10`}>
              {decidedOrgs.map(o => (
                <li key={o.organization_id} className='grid min-h-12 grid-cols-[1fr_auto] items-center gap-x-4 px-5 py-2.5 sm:grid-cols-[1fr_96px_120px_80px] sm:px-6'>
                  <span className='truncate text-[15px] text-[#172B2C]'>{o.name}</span>
                  <span className='hidden text-[14px] text-[#595959] sm:block'>{o.organization_type === 'company' ? 'شركة' : 'جمعية'}</span>
                  <span className='hidden text-[14px] text-[#595959] sm:block'>{o.city}</span>
                  <span className={cn('text-[14px]', o.approval_status === 'rejected' ? 'text-[#C8401A]' : 'text-[#174B4E]')}>
                    {o.approval_status === 'approved' ? 'معتمدة' : 'مرفوضة'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 2. Volunteer verification */}
      <section aria-labelledby='vols-h' className='grid gap-4'>
        <h2 id='vols-h' className={sectionTitle}>توثيق المتطوعين</h2>
        {pendingVols.length === 0
          ? <p className='text-[15px] text-[#595959]'>لا يوجد متطوعون ينتظرون التوثيق، وستظهر الطلبات الجديدة هنا</p>
          : (
            <ul className={`${cardClass} divide-y divide-[#172B2C]/10`}>
              {pendingVols.map(([uid, v]) => (
                <li key={uid} className={queueRow}>
                  <div className='grid min-w-0 gap-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <p className='text-[17px] font-semibold text-[#172B2C]'>{userName(uid)}</p>
                      <Waiting>ينتظر التوثيق</Waiting>
                    </div>
                    <p className='text-[14px] text-[#595959]'>
                      يتطوع في {v.service_area}،{' '}
                      <span className={v.training_passed ? 'text-[#174B4E]' : 'font-medium text-[#C8401A]'}>
                        {v.training_passed ? 'اجتاز الاختبار التوعوي' : 'لم يكمل الاختبار التوعوي'}
                      </span>
                    </p>
                  </div>
                  <div className='flex gap-2'>
                    <Button className={actionBtn} onClick={() => { verifyVolunteer(me.user_id, uid, 'verified'); toast(`وُثق المتطوع ${userName(uid)}`) }}>توثيق المتطوع</Button>
                    <Button variant='outline' className={actionBtn} onClick={() => { verifyVolunteer(me.user_id, uid, 'rejected'); toast(`رُفض توثيق ${userName(uid)}`, 'info') }}>رفض التوثيق</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
      </section>

      {/* 3. Safety reports */}
      <section aria-labelledby='reports-h' className='grid gap-4'>
        <h2 id='reports-h' className={sectionTitle}>بلاغات السلامة</h2>
        {db.safetyReports.length === 0 && <Empty>لا توجد بلاغات سلامة، وستظهر هنا البلاغات التي يرسلها المستخدمون</Empty>}
        {db.safetyReports.map(r => r.status === 'open' ? (
          <article key={r.report_id} className='grid gap-4 rounded-2xl border border-[#D93E39]/35 bg-white p-5 sm:p-6'>
            <div className='flex flex-wrap items-start justify-between gap-3'>
              <div className='min-w-0'>
                <h3 className='text-[17px] font-semibold text-[#172B2C]'>بلاغ ضد {userName(r.reported_user_id)}</h3>
                <p className='text-[13px] text-[#595959]'>أرسله {userName(r.reporter_id)} في <bdi className='tabular-nums'>{r.created_at}</bdi></p>
              </div>
              <span className='inline-flex items-center rounded-md bg-[#D93E39]/10 px-2 py-0.5 text-[13px] font-medium text-[#D93E39]'>مفتوح</span>
            </div>
            <p className='text-[15px] leading-[1.7] text-[#172B2C]'>{r.description}</p>
            <div className='grid gap-2 border-t border-[#172B2C]/10 pt-4'>
              <label htmlFor={`res-${r.report_id}`} className='text-[14px] font-medium text-[#172B2C]'>قرار المعالجة</label>
              <div className='flex flex-wrap gap-2'>
                <input
                  id={`res-${r.report_id}`}
                  placeholder='مثال: تحذير المتطوع وإغلاق البلاغ'
                  value={resText[r.report_id] || ''}
                  onChange={e => setResText(s => ({ ...s, [r.report_id]: e.target.value }))}
                  className={cn(fieldClass, 'min-h-10 w-auto min-w-50 flex-1')}
                />
                <Button
                  className={actionBtn}
                  onClick={() => {
                    resolveSafetyReport(me.user_id, r.report_id, resText[r.report_id] || 'تحذير وإغلاق', false)
                    toast('أُغلق البلاغ وسُجل القرار في سجل الإجراءات')
                  }}
                >
                  إغلاق البلاغ
                </Button>
                <Button variant='destructive' className={actionBtn} onClick={() => setSuspendTarget(r)}>
                  تعليق حساب {userName(r.reported_user_id)}
                </Button>
              </div>
              <p className='text-[13px] text-[#595959]'>إذا تركت القرار فارغا يُسجل «تحذير وإغلاق»</p>
            </div>
          </article>
        ) : (
          <article key={r.report_id} className={`${cardClass} grid gap-1 px-5 py-4 sm:px-6`}>
            <div className='flex flex-wrap items-baseline justify-between gap-2'>
              <h3 className='text-[15px] font-medium text-[#172B2C]'>بلاغ ضد {userName(r.reported_user_id)}</h3>
              <span className='text-[13px] text-[#174B4E]'>عولج في <bdi className='tabular-nums'>{r.resolved_at}</bdi></span>
            </div>
            <p className='text-[14px] text-[#595959]'>{r.description}</p>
            <p className='text-[14px] text-[#172B2C]'>القرار: {r.resolution}</p>
          </article>
        ))}
      </section>

      {/* 4. Admin action log with pagination */}
      <section aria-labelledby='audit-h' className='grid gap-4'>
        <h2 id='audit-h' className={sectionTitle}>سجل الإجراءات الإدارية</h2>
        {filteredAudits.length === 0 ? (
          <Empty>{q ? 'لا توجد إجراءات تطابق البحث، جرّب كلمة أخرى' : 'لم تُسجل أي إجراءات بعد، وسيظهر هنا كل قرار تتخذه'}</Empty>
        ) : (
          <div className={`${cardClass} overflow-hidden`}>
            <div className='hidden grid-cols-[110px_1fr_1fr_140px_80px] gap-4 border-b border-[#172B2C]/10 px-6 py-3 text-[13px] text-[#595959] md:grid' aria-hidden='true'>
              <span>التاريخ</span><span>الإجراء</span><span>على</span><span>بواسطة</span><span>النتيجة</span>
            </div>
            <ol className='divide-y divide-[#172B2C]/10'>
              {pagedAudits.map(a => {
                const isWarn = a.action === 'suspend_user' || a.outcome === 'rejected'
                return (
                  <li key={a.audit_id} className='grid gap-1 px-5 py-3.5 md:grid-cols-[110px_1fr_1fr_140px_80px] md:items-center md:gap-4 md:px-6'>
                    <time className='text-[13px] tabular-nums text-[#595959]'>{a.occurred_at}</time>
                    <span className='text-[15px] font-medium text-[#172B2C]'>{ACTION_LABEL[a.action] || a.action}</span>
                    <span className='text-[14px] text-[#172B2C]'>{targetLabel(a.target_type, a.target_id)}</span>
                    <span className='text-[14px] text-[#595959]'><span className='md:hidden'>بواسطة </span>{userName(a.actor_user_id)}</span>
                    <span className={cn('text-[14px] font-medium', isWarn ? 'text-[#D93E39]' : 'text-[#174B4E]')}>
                      {OUTCOME_LABEL[a.outcome] || a.outcome}
                    </span>
                  </li>
                )
              })}
            </ol>
            {totalAuditPages > 1 && <Pagination page={safeAuditPage} totalPages={totalAuditPages} onChange={setAuditPage} className='border-t border-[#172B2C]/10 px-6 py-4' />}
          </div>
        )}
      </section>

      {/* Confirmation before suspending an account */}
      <PopUp
        open={!!suspendTarget}
        onClose={() => setSuspendTarget(null)}
        title={suspendTarget ? `تعليق حساب ${userName(suspendTarget.reported_user_id)}؟` : ''}
        description={suspendTarget ? `سيُمنع «${userName(suspendTarget.reported_user_id)}» من تسجيل الدخول فورا، ويُغلق البلاغ ويُسجل القرار في سجل الإجراءات` : ''}
        actions={
          <>
            <Button
              variant='destructive'
              className={actionBtn}
              onClick={() => {
                resolveSafetyReport(me.user_id, suspendTarget.report_id, resText[suspendTarget.report_id] || 'تعليق فوري للحساب', true)
                toast(`عُلق حساب ${userName(suspendTarget.reported_user_id)}`, 'error')
                setSuspendTarget(null)
              }}
            >
              تعليق الحساب ومنع الدخول
            </Button>
            <Button variant='outline' className={actionBtn} onClick={() => setSuspendTarget(null)}>إلغاء</Button>
          </>
        }
      />
    </div>
  )
}
