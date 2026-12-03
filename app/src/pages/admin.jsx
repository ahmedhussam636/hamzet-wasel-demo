import { useCallback, useState } from 'react'
import { useStore } from '@/lib/store'
import { admin } from '@/lib/api/endpoints'
import { useAction, useAsync } from '@/lib/async'
import { items } from '@/lib/api/normalize'
import { PageHeader } from '@/components/kit'
import { AuditLogSection } from '@/components/admin/audit-log-section'
import { DecisionSummary } from '@/components/admin/decision-summary'
import { OrgReviewsSection } from '@/components/admin/org-reviews-section'
import { SafetyReportsSection } from '@/components/admin/safety-reports-section'
import { SuspendDialog } from '@/components/admin/suspend-dialog'
import { VolunteerReviewsSection } from '@/components/admin/volunteer-reviews-section'
import { AUDIT_PER_PAGE, DEFAULT_RESOLUTION, QUEUE_PAGE_SIZE } from '@/components/admin/utils'

const DECIDED = new Set(['approved', 'rejected', 'verified'])
const isUndecided = v => !v.decidedAt && !DECIDED.has(v.status)

export default function AdminDashboard() {
  const { me, searchQuery } = useStore()
  const { run, isPending } = useAction()
  const [auditPage, setAuditPage] = useState(1)
  const [suspendTarget, setSuspendTarget] = useState(null)
  const q = searchQuery.trim()

  const orgs = useAsync(async () => items(await admin.organizationReviews({ pageSize: QUEUE_PAGE_SIZE })), [])
  const vols = useAsync(async () => items(await admin.volunteerReviews({ pageSize: QUEUE_PAGE_SIZE })).filter(isUndecided), [])
  const reports = useAsync(async () => items(await admin.safetyReports({ pageSize: QUEUE_PAGE_SIZE })), [])
  const audit = useAsync(() => admin.audit(auditPage, AUDIT_PER_PAGE), [auditPage])
  const reloadAudit = audit.reload

  // 'approve' | 'reject' | 'resolve' | 'suspend' while an action on that item is running
  const pendingOf = useCallback(
    id => ['approve', 'reject', 'resolve', 'suspend'].find(kind => isPending(`${kind}:${id}`)) || null,
    [isPending],
  )

  const decideOrg = async (review, approve) => {
    const name = review.organizationName || 'الجهة'
    const res = await run(`${approve ? 'approve' : 'reject'}:${review.reviewId}`, () => admin.decideOrganizationReview(review.reviewId, approve), {
      success: approve ? `اعتُمدت ${name}` : `رُفض طلب ${name}`,
    })
    if (res.ok) { orgs.reload(); reloadAudit() }
  }

  const decideVolunteer = async (review, approve) => {
    const name = review.volunteerName || 'المتطوع'
    const res = await run(`${approve ? 'approve' : 'reject'}:${review.reviewId}`, () => admin.decideVolunteerReview(review.reviewId, approve), {
      success: approve ? `وُثق المتطوع ${name}` : `رُفض توثيق ${name}`,
    })
    if (res.ok) { vols.reload(); reloadAudit() }
  }

  const resolveReport = async (report, resolution, suspendUser = false) => {
    const kind = suspendUser ? 'suspend' : 'resolve'
    const res = await run(`${kind}:${report.reportId}`, () => admin.resolveSafetyReport(report.reportId, { status: 'resolved', resolution, suspendUser }), {
      success: suspendUser ? `عُلق حساب ${report.reportedUserName || 'المستخدم'}` : 'أُغلق البلاغ وسُجل القرار في سجل الإجراءات',
    })
    if (res.ok) { reports.reload(); reloadAudit() }
    return res.ok
  }

  const confirmSuspend = async () => {
    if (!suspendTarget) return
    const ok = await resolveReport(suspendTarget.report, suspendTarget.text || 'تعليق فوري للحساب', true)
    if (ok) setSuspendTarget(null)
  }

  const count = (state, fn) => (state.data ? state.data.filter(fn).length : null)

  return (
    <div className='grid gap-10'>
      <PageHeader title='لوحة الإدارة' description='اعتماد الشركات والجمعيات، وتوثيق المتطوعين، ومعالجة بلاغات السلامة، مع سجل لكل قرار' />

      <DecisionSummary
        orgs={count(orgs, o => o.approvalStatus === 'pending')}
        volunteers={vols.data ? vols.data.length : null}
        reports={count(reports, r => r.status === 'open')}
      />

      <OrgReviewsSection state={orgs} query={q} pendingOf={pendingOf} onDecide={decideOrg} />
      <VolunteerReviewsSection state={vols} query={q} pendingOf={pendingOf} onDecide={decideVolunteer} />
      <SafetyReportsSection
        state={reports}
        pendingOf={pendingOf}
        onResolve={(report, text) => resolveReport(report, text || DEFAULT_RESOLUTION)}
        onSuspend={(report, text) => setSuspendTarget({ report, text })}
      />
      <AuditLogSection state={audit} page={auditPage} onPageChange={setAuditPage} query={q} myId={me?.user_id} />

      <SuspendDialog
        target={suspendTarget}
        pending={!!suspendTarget && isPending(`suspend:${suspendTarget.report.reportId}`)}
        onConfirm={confirmSuspend}
        onClose={() => setSuspendTarget(null)}
      />
    </div>
  )
}
