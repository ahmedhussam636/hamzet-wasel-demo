// Roles accepted by POST /landing/interest
export const ROLES = [
  { value: 'disabled_user', label: 'باحث عن عمل / صاحب إعاقة' },
  { value: 'volunteer', label: 'متطوع' },
  { value: 'company', label: 'شركة' },
  { value: 'association', label: 'جمعية أهلية' },
  { value: 'shop', label: 'متجر' },
]

// Fields of GET /stats/public (and GET /landing/stats) shown in the hero, in order
export const STAT_FIELDS = [
  { key: 'disabledUsers', label: 'الأعضاء من أصحاب الإعاقة' },
  { key: 'publishedJobs', label: 'الوظائف المهيأة' },
  { key: 'verifiedVolunteers', label: 'المتطوعون الموثقون' },
  { key: 'approvedOrganizations', label: 'الجهات والشركات' },
  { key: 'completedHelpRequests', label: 'طلبات مساعدة مكتملة' },
  { key: 'interests', label: 'سجّلوا اهتمامهم' },
]

export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim())
