import { admin } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'

// The safety-report list carries no description; load it (and the resolution) from the detail
export function useReportDetail(reportId) {
  return useAsync(() => admin.safetyReport(reportId), [reportId])
}
