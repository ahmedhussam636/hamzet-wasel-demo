// Helpers for the company jobs screen: read JobDto / ApplicationDto defensively and build
// the snake_case body of POST /company/jobs and PATCH /company/jobs/{jobId}.
import { pick } from '@/lib/api/normalize'

export const labelClass = 'text-[14px] font-medium text-[#172B2C]'

// Statuses a company may set (PATCH /company/applications/{id}/status); "submitted" is only the initial one
export const SETTABLE_STATUSES = ['under_review', 'interview', 'accepted', 'rejected']

export const JOB_STATUS_LABELS = { published: 'منشورة', closed: 'مغلقة', archived: 'مؤرشفة', draft: 'مسودة' }

const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0)

export function normalizeCompanyJob(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    id: String(pick(r, 'jobId', 'id', 'job_id') ?? ''),
    title: pick(r, 'title') || 'وظيفة',
    description: pick(r, 'description') || '',
    employmentType: pick(r, 'employmentType', 'employment_type') || '',
    workArrangement: pick(r, 'workArrangement', 'work_arrangement') || '',
    location: pick(r, 'location') || '',
    accessibilityInformation: pick(r, 'accessibilityInformation', 'accessibility_information') || '',
    accommodations: Array.isArray(r.accommodations) ? r.accommodations : [],
    skills: Array.isArray(r.skills) ? r.skills : [],
    status: pick(r, 'status') || 'published',
    applicationsCount: num(pick(r, 'applicationsCount', 'applications_count')),
  }
}

export function normalizeApplicant(raw) {
  const r = raw && typeof raw === 'object' ? raw : {}
  return {
    id: String(pick(r, 'applicationId', 'id', 'application_id') ?? ''),
    name: pick(r, 'applicantName', 'applicant_name') || 'متقدم',
    text: pick(r, 'applicationText', 'application_text') || '',
    sharedNeeds: pick(r, 'voluntarilySharedNeeds', 'voluntarily_shared_needs') || '',
    status: pick(r, 'status') || 'submitted',
    submittedAt: pick(r, 'submittedAt', 'submitted_at', 'createdAt'),
  }
}

export const isOpenJob = job => !['closed', 'archived'].includes(job.status)

export const EMPTY_JOB_FORM = {
  title: '',
  description: '',
  employment_type: '',
  work_arrangement: '',
  location: '',
  accommodations: [],
  skills: [],
  accessibility_information: '',
}

// Job from the server → form values (catalogue names/keys resolved to ids through useLookups)
export function jobToForm(job, lookups) {
  const skillIds = job.skills
    .map(s => (s && typeof s === 'object' ? (pick(s, 'skillId', 'id') ?? lookups.skillIds([pick(s, 'name')])[0]) : lookups.skillIds([s])[0]))
    .filter(v => v !== undefined && v !== null)
  return {
    title: job.title,
    description: job.description,
    employment_type: job.employmentType,
    work_arrangement: job.workArrangement,
    location: job.location,
    accommodations: lookups.accommodationIds(job.accommodations),
    skills: [...new Set(skillIds)],
    accessibility_information: job.accessibilityInformation,
  }
}

// Form values → request body; accommodations and skills are catalogue ids from GET /meta/lookups
export function formToBody(f) {
  return {
    title: f.title.trim(),
    description: f.description.trim(),
    employment_type: f.employment_type,
    work_arrangement: f.work_arrangement,
    location: f.location || null,
    accommodations: f.accommodations,
    skills: f.skills,
    accessibility_information: f.accessibility_information.trim() || null,
  }
}

export function validateJobForm(f) {
  if (!f.title.trim() || f.description.trim().length < 10) return 'أدخل المسمى الوظيفي ووصفا لا يقل عن 10 أحرف'
  if (!f.employment_type || !f.work_arrangement) return 'اختر نوع الدوام ونظام العمل'
  if (f.accommodations.length === 0) return 'اختر تسهيلا واحدا على الأقل حتى تظهر الوظيفة في المطابقة'
  return ''
}
