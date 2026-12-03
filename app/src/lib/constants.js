// Arabic labels for the enum keys the API returns. Catalogue lists (skills, needs,
// accommodations, cities...) are NOT here: they always come from GET /meta/lookups via useLookups().

export const EMPLOYMENT_TYPES = { full_time: 'دوام كامل', part_time: 'دوام جزئي', internship: 'تدريب' }
export const WORK_ARRANGEMENTS = { remote: 'عن بعد', onsite: 'من المقر', hybrid: 'هجين' }

export const APPLICATION_STATUS = {
  submitted: 'تم الإرسال',
  under_review: 'قيد المراجعة',
  interview: 'مقابلة',
  accepted: 'مقبول',
  rejected: 'غير مقبول',
}

export const HELP_MODES = { online: 'عن بعد', field: 'ميداني' }
export const VOLUNTEER_MODES = { online_only: 'عن بعد فقط', online_and_field: 'عن بعد وميداني' }

export const REQUEST_STATUS = {
  open: 'مفتوح',
  accepted: 'بانتظار تأكيد المتطوع',
  in_progress: 'قيد التنفيذ',
  completed: 'مكتمل',
  cancelled: 'ملغي',
}

export const FACILITY_LABELS = {
  ramp: 'منحدر كراسي متحركة',
  elevator: 'مصعد',
  accessible_restroom: 'دورة مياه مهيأة',
  visual_alarm: 'تنبيه ضوئي',
  sign_language: 'دعم لغة الإشارة',
}

export const DIRECTORY_ITEM_TYPES = { service: 'خدمة', program: 'برنامج', event: 'فعالية' }
