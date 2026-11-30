// Seed data shaped after the ERD (table and column names kept in snake_case on purpose).

export const NEED_TYPES = [
  { need_type_id: 1, name: 'visual', label: 'بصرية' },
  { need_type_id: 2, name: 'motor', label: 'حركية' },
  { need_type_id: 3, name: 'hearing', label: 'سمعية' },
]

export const ACCOMMODATIONS = [
  { accommodation_id: 1, name: 'مدخل بدون درج ومصعد', category: 'motor' },
  { accommodation_id: 2, name: 'دورة مياه مهيأة', category: 'motor' },
  { accommodation_id: 3, name: 'مكتب قابل لضبط الارتفاع', category: 'motor' },
  { accommodation_id: 4, name: 'برامج متوافقة مع قارئ الشاشة', category: 'visual' },
  { accommodation_id: 5, name: 'مستندات بخط كبير أو صوتية', category: 'visual' },
  { accommodation_id: 6, name: 'مترجم لغة إشارة', category: 'hearing' },
  { accommodation_id: 7, name: 'اجتماعات بترجمة نصية', category: 'hearing' },
  { accommodation_id: 8, name: 'ساعات عمل مرنة', category: 'general' },
]

export const EMPLOYMENT_TYPES = { full_time: 'دوام كامل', part_time: 'دوام جزئي', internship: 'تدريب' }
export const WORK_ARRANGEMENTS = { remote: 'عن بعد', onsite: 'من المقر', hybrid: 'هجين' }
export const CITIES = ['المنصورة', 'القاهرة', 'الجيزة', 'الإسكندرية']

export const APPLICATION_STATUS = {
  submitted: 'تم الإرسال',
  under_review: 'قيد المراجعة',
  interview: 'مقابلة',
  accepted: 'مقبول',
  rejected: 'غير مقبول',
}

export const SKILLS = [
  { skill_id: 1, name: 'قراءة مستندات ورسائل' },
  { skill_id: 2, name: 'لغة الإشارة' },
  { skill_id: 3, name: 'مرافقة في مشوار' },
  { skill_id: 4, name: 'مساعدة تقنية' },
  { skill_id: 5, name: 'تعبئة استمارات حكومية' },
  { skill_id: 6, name: 'تسوق واحتياجات منزلية' },
]

export const HELP_MODES = { online: 'عن بعد', field: 'ميداني' }
export const VOLUNTEER_MODES = { online_only: 'عن بعد فقط', online_and_field: 'عن بعد وميداني' }
export const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']

export const REQUEST_STATUS = {
  open: 'مفتوح',
  accepted: 'بانتظار تأكيد المتطوع',
  in_progress: 'قيد التنفيذ',
  completed: 'مكتمل',
  cancelled: 'ملغي',
}

export const FACILITY_TYPES = [
  { facility_type_id: 1, name: 'ramp', label: 'منحدر كراسي متحركة' },
  { facility_type_id: 2, name: 'elevator', label: 'مصعد' },
  { facility_type_id: 3, name: 'accessible_restroom', label: 'دورة مياه مهيأة' },
  { facility_type_id: 4, name: 'visual_alarm', label: 'تنبيه ضوئي' },
  { facility_type_id: 5, name: 'sign_language', label: 'دعم لغة الإشارة' },
]

export const DIRECTORY_ITEM_TYPES = { service: 'خدمة', program: 'برنامج', event: 'فعالية' }

export const INTEREST_FIELDS = [
  'التكنولوجيا والبرمجة',
  'خدمة العملاء والدعم',
  'التصميم وصناعة المحتوى',
  'تحليل وإدخال البيانات',
  'التعليم والتدريب',
  'الإدارة والمحاسبة',
  'التطوع والعمل المجتمعي',
  'إمكانية الوصول وتجربة المستخدم',
]

export const SUGGESTED_SKILLS = [
  'خدمة عملاء',
  'إدخال بيانات',
  'Excel',
  'اختبار برمجيات',
  'تحليل بيانات',
  'كتابة',
  'تنظيم',
  'تصميم',
  'Canva',
  'تواصل فعّال',
]

export const TRAINING_QUESTIONS = [
  {
    id: 'q1',
    question: 'عند مساعدة شخص كفيف في التنقل، ما التصرف الصحيح؟',
    options: ['الإمساك بذراعه وسحبه مباشرة', 'تقديم ذراعك له ليختار الإمساك بها ووصف الطريق بهدوء', 'المشي أمامه بصمت'],
    correct: 1,
  },
  {
    id: 'q2',
    question: 'في طلبات المساعدة، متى يُسمح ببدء محادثة مباشرة؟',
    options: ['بمجرد إرسال العرض', 'بعد اختيار صاحب الطلب للعرض وتأكيد المتطوع (القبول المتبادل)', 'في أي وقت عبر رقم الهاتف'],
    correct: 1,
  },
  {
    id: 'q3',
    question: 'عند التواصل مع شخص أصم أو ضعيف سمع دون مترجم إشارة:',
    options: ['التحدث بصوت مرتفع جداً', 'استخدام نص واضح أو بطاقات التواصل والنظر إليه مباشرة', 'الاكتفاء بالإشارة السريعة'],
    correct: 1,
  },
]

export function seed() {
  return {
    users: [
      { user_id: 'u1', role: 'disabled_user', email: 'sara@hamzetwasl.org', display_name: 'سارة محمود', city: 'القاهرة', account_status: 'active', bio: 'أبحث عن فرص عمل مرنة أو عن بعد في خدمة العملاء وإدخال البيانات.', interests: ['خدمة العملاء والدعم', 'تحليل وإدخال البيانات'], skills: ['خدمة عملاء', 'إدخال بيانات', 'Excel'] },
      { user_id: 'u2', role: 'volunteer', email: 'omar@hamzetwasl.org', display_name: 'عمر خالد', city: 'القاهرة', account_status: 'active', bio: 'متطوع للمساعدة التقنية وتعبئة الاستمارات وقراءة المستندات.', interests: ['التطوع والعمل المجتمعي', 'التكنولوجيا والبرمجة'], skills: ['مساعدة تقنية', 'تواصل فعّال'] },
      { user_id: 'u3', role: 'company', email: 'hr@nouran.tech', display_name: 'منى عادل', city: 'القاهرة', account_status: 'active', bio: 'مسؤولة التوظيف الدامج في نوران للبرمجيات.', interests: ['التكنولوجيا والبرمجة', 'إمكانية الوصول وتجربة المستخدم'], skills: ['توظيف دامج'] },
      { user_id: 'u4', role: 'association', email: 'info@nour-assoc.org', display_name: 'أحمد شوقي', city: 'المنصورة', account_status: 'active', bio: 'منسق البرامج والتأهيل في جمعية النور بالمنصورة.', interests: ['التطوع والعمل المجتمعي', 'التعليم والتدريب'], skills: ['تنظيم'] },
      { user_id: 'u5', role: 'admin', email: 'admin@hamzetwasl.org', display_name: 'إدارة المنصة', city: 'المنصورة', account_status: 'active', bio: '', interests: [], skills: [] },
      { user_id: 'v3', role: 'volunteer', email: 'laila@example.com', display_name: 'ليلى حسن', city: 'الجيزة', account_status: 'active', bio: '', interests: [], skills: [] },
      { user_id: 'v4', role: 'volunteer', email: 'youssef@example.com', display_name: 'يوسف إبراهيم', city: 'القاهرة', account_status: 'active', bio: '', interests: [], skills: [] },
      { user_id: 'v5', role: 'volunteer', email: 'nada@example.com', display_name: 'ندى سمير', city: 'الإسكندرية', account_status: 'active', bio: '', interests: [], skills: [] },
      { user_id: 'v6', role: 'volunteer', email: 'karim@example.com', display_name: 'كريم فتحي', city: 'القاهرة', account_status: 'active', bio: '', interests: [], skills: [] },
      { user_id: 'u7', role: 'disabled_user', email: 'ahmed@example.com', display_name: 'أحمد رمضان', city: 'القاهرة', account_status: 'active', bio: '', interests: [], skills: [] },
      { user_id: 'u8', role: 'disabled_user', email: 'heba@example.com', display_name: 'هبة علي', city: 'الجيزة', account_status: 'active', bio: '', interests: [], skills: [] },
    ],

    // CONSENT_RECORD & USER_NEED: stored only with explicit separate consent
    consents: [
      { consent_id: 'c1', user_id: 'u1', purpose: 'store_declared_needs', granted_at: '2026-11-20', withdrawn_at: null },
    ],

    seekerProfiles: {
      u1: {
        need_types: ['motor'],
        consent_id: 'c1',
        extra_accommodations: [8],
        work_arrangements: ['remote', 'hybrid'],
        employment_types: ['full_time', 'part_time'],
        skills: ['خدمة عملاء', 'إدخال بيانات', 'Excel'],
      },
    },

    organizations: [
      { organization_id: 'o1', owner_user_id: 'u3', organization_type: 'company', name: 'نوران للبرمجيات', field: 'تطوير البرمجيات', description: 'شركة تقنية توفر بيئة عمل هجينة ومهيأة.', city: 'القاهرة', approval_status: 'approved' },
      { organization_id: 'o2', owner_user_id: null, organization_type: 'company', name: 'بنك المستقبل', field: 'الخدمات المصرفية', description: 'فروع مهيأة وبرامج تدريب دامجة.', city: 'القاهرة', approval_status: 'approved' },
      { organization_id: 'o3', owner_user_id: null, organization_type: 'company', name: 'متاجر سوق البلد', field: 'التجزئة', description: 'سلاسل إمداد وتسويق إلكتروني.', city: 'الإسكندرية', approval_status: 'approved' },
      { organization_id: 'o4', owner_user_id: null, organization_type: 'company', name: 'مجموعة دار الشفاء', field: 'الرعاية الصحية', description: 'شبكة عيادات ومراكز طبية.', city: 'الجيزة', approval_status: 'approved' },
      { organization_id: 'o5', owner_user_id: 'u4', organization_type: 'association', name: 'جمعية النور للتأهيل', field: 'التأهيل والدعم المجتمعي', description: 'تدريب مهني وجلسات دعم نفسي وتأهيل حركي وبصري بالمنصورة.', city: 'المنصورة', approval_status: 'approved' },
      { organization_id: 'o6', owner_user_id: null, organization_type: 'company', name: 'شركة أفق للتجارة', field: 'الخدمات اللوجستية', description: 'طلب انضمام جديد ينتظر مراجعة الإدارة.', city: 'المنصورة', approval_status: 'pending' },
    ],

    directoryItems: [
      { item_id: 'd1', organization_id: 'o5', item_type: 'service', title: 'جلسات تأهيل وظيفي واستخراج بطاقة الخدمات', description: 'مساعدة مجانية في تجهيز الأوراق ومراجعة التقييم الوظيفي.', starts_at: '2026-11-01', publication_status: 'published' },
      { item_id: 'd2', organization_id: 'o5', item_type: 'program', title: 'دورة مهارات الحاسب وقارئات الشاشة', description: 'برنامج تدريبي عملي لمدة 4 أسابيع للمكفوفين وضعاف البصر.', starts_at: '2026-12-05', publication_status: 'published' },
      { item_id: 'd3', organization_id: 'o5', item_type: 'event', title: 'ملتقى التوظيف الدامج بالدقهلية', description: 'لقاء مباشر مع شركات معتمدة في مدينة المنصورة.', starts_at: '2026-12-15', publication_status: 'published' },
    ],

    inquiries: [
      { inquiry_id: 'inq1', organization_id: 'o5', item_id: 'd1', sender_id: 'u1', subject: 'الأوراق المطلوبة لبطاقة الخدمات', status: 'replied', created_at: '2026-11-25', messages: [
        { message_id: 'im1', sender_id: 'u1', body: 'ما المستندات المطلوبة قبل الحضور لمقر الجمعية؟', sent_at: '2026-11-25' },
        { message_id: 'im2', sender_id: 'u4', body: 'بطاقة الرقم القومي وصورتان شخصيتان فقط، والمقر بالدور الأرضي.', sent_at: '2026-11-25' },
      ] },
    ],

    jobs: [
      { job_id: 'j1', organization_id: 'o1', title: 'ممثل خدمة عملاء', description: 'الرد على استفسارات العملاء عبر المحادثة والبريد، ومتابعة الشكاوى حتى حلها.', employment_type: 'full_time', work_arrangement: 'remote', location: 'القاهرة', accommodations: [4, 7, 8], skills: ['خدمة عملاء', 'كتابة'], accessibility_information: 'نوفر جهاز عمل مجهز مسبقا وتدريب أول أسبوعين عن بعد.', status: 'published', published_at: '2026-11-20' },
      { job_id: 'j2', organization_id: 'o1', title: 'مختبر برمجيات يدوي', description: 'اختبار تطبيقات الويب والموبايل وكتابة تقارير الأخطاء.', employment_type: 'full_time', work_arrangement: 'hybrid', location: 'القاهرة', accommodations: [1, 2, 3, 8], skills: ['اختبار برمجيات', 'Excel'], accessibility_information: 'المكتب في الدور الأرضي مع موقف سيارات قريب من المدخل.', status: 'published', published_at: '2026-11-22' },
      { job_id: 'j3', organization_id: 'o2', title: 'مدخل بيانات', description: 'إدخال ومراجعة بيانات العملاء في نظام البنك الداخلي.', employment_type: 'part_time', work_arrangement: 'onsite', location: 'القاهرة', accommodations: [1, 2], skills: ['إدخال بيانات', 'Excel'], accessibility_information: 'فرع التجمع الخامس مهيأ بالكامل للكراسي المتحركة.', status: 'published', published_at: '2026-11-18' },
      { job_id: 'j4', organization_id: 'o3', title: 'أمين مخزن', description: 'جرد البضائع وتنظيم الرفوف واستلام الشحنات.', employment_type: 'full_time', work_arrangement: 'onsite', location: 'الإسكندرية', accommodations: [6], skills: ['تنظيم', 'جرد'], accessibility_information: 'مشرف يجيد لغة الإشارة في كل وردية.', status: 'published', published_at: '2026-11-15' },
      { job_id: 'j5', organization_id: 'o4', title: 'موظف حجوزات عيادات', description: 'تنسيق مواعيد المرضى عبر الهاتف والنظام الإلكتروني.', employment_type: 'full_time', work_arrangement: 'hybrid', location: 'الجيزة', accommodations: [1, 2, 8], skills: ['خدمة عملاء', 'تنظيم'], accessibility_information: 'يومان من المقر وثلاثة أيام عن بعد.', status: 'published', published_at: '2026-11-24' },
      { job_id: 'j6', organization_id: 'o2', title: 'متدرب تحليل بيانات', description: 'تدريب لمدة ستة أشهر على إعداد التقارير ولوحات المتابعة.', employment_type: 'internship', work_arrangement: 'remote', location: 'القاهرة', accommodations: [4, 5, 7, 8], skills: ['Excel', 'تحليل بيانات'], accessibility_information: 'كل مواد التدريب متاحة بصيغ نصية وصوتية.', status: 'published', published_at: '2026-11-25' },
      { job_id: 'j7', organization_id: 'o3', title: 'مصمم منشورات تسويقية', description: 'تصميم منشورات العروض الأسبوعية لصفحات المتجر.', employment_type: 'part_time', work_arrangement: 'remote', location: 'الإسكندرية', accommodations: [8], skills: ['تصميم', 'Canva'], accessibility_information: 'تسليم مرن دون ساعات حضور ثابتة.', status: 'published', published_at: '2026-11-26' },
    ],

    applications: [
      { application_id: 'a1', job_id: 'j3', applicant_id: 'u1', application_text: 'لدي خبرة سنتين في إدخال البيانات.', voluntarily_shared_needs: 'أستخدم كرسيا متحركا وأحتاج مدخلا بدون درج.', status: 'under_review', submitted_at: '2026-11-21' },
      { application_id: 'a2', job_id: 'j1', applicant_id: 'u7', application_text: 'عملت في مركز اتصال لمدة عام.', voluntarily_shared_needs: '', status: 'submitted', submitted_at: '2026-11-23' },
      { application_id: 'a3', job_id: 'j2', applicant_id: 'u8', application_text: 'أنهيت دورة في اختبار البرمجيات.', voluntarily_shared_needs: 'أحتاج ترجمة نصية في الاجتماعات.', status: 'interview', submitted_at: '2026-11-24' },
    ],
    statusChanges: [],

    volunteers: {
      u2: { help_mode: 'online_and_field', service_area: 'القاهرة', skill_level: 'intermediate', weekly_hours: 6, verification_status: 'verified', training_passed: true, skills: [1, 4, 5], days: ['السبت', 'الاثنين', 'الأربعاء'], rating: 4.8, completed: 14 },
      v3: { help_mode: 'online_only', service_area: 'الجيزة', skill_level: 'advanced', weekly_hours: 4, verification_status: 'verified', training_passed: true, skills: [2, 1], days: ['الأحد', 'الثلاثاء'], rating: 4.9, completed: 22 },
      v4: { help_mode: 'online_and_field', service_area: 'القاهرة', skill_level: 'beginner', weekly_hours: 8, verification_status: 'verified', training_passed: true, skills: [3, 6], days: ['السبت', 'الأحد', 'الخميس'], rating: 4.5, completed: 6 },
      v5: { help_mode: 'online_only', service_area: 'الإسكندرية', skill_level: 'intermediate', weekly_hours: 3, verification_status: 'verified', training_passed: true, skills: [4, 5], days: ['الاثنين', 'الأربعاء'], rating: 4.7, completed: 9 },
      v6: { help_mode: 'online_and_field', service_area: 'القاهرة', skill_level: 'intermediate', weekly_hours: 5, verification_status: 'pending', training_passed: false, skills: [3, 5], days: ['الاثنين', 'الثلاثاء'], rating: 0, completed: 0 },
    },

    helpRequests: [
      { request_id: 'r1', requester_id: 'u1', skill_id: 5, help_mode: 'online', category: 'استمارات', description: 'أحتاج مساعدة في تعبئة استمارة تجديد بطاقة الخدمات المتكاملة على الموقع الحكومي.', approximate_area: 'القاهرة', urgency: 'normal', preferred_day: 'الاثنين', status: 'open', created_at: '2026-11-27' },
      { request_id: 'r2', requester_id: 'u7', skill_id: 3, help_mode: 'field', category: 'مرافقة', description: 'مرافقة إلى مكتب التأمينات في مدينة نصر لتقديم أوراق.', approximate_area: 'القاهرة', urgency: 'urgent', preferred_day: 'السبت', status: 'open', created_at: '2026-11-28' },
      { request_id: 'r3', requester_id: 'u8', skill_id: 1, help_mode: 'online', category: 'قراءة', description: 'قراءة خطاب من البنك وشرح المطلوب مني.', approximate_area: 'الجيزة', urgency: 'normal', preferred_day: 'الأربعاء', status: 'open', created_at: '2026-11-26' },
      { request_id: 'r4', requester_id: 'u7', skill_id: 4, help_mode: 'online', category: 'تقنية', description: 'ضبط إعدادات قارئ الشاشة على هاتف أندرويد جديد.', approximate_area: 'القاهرة', urgency: 'normal', preferred_day: 'الاثنين', status: 'open', created_at: '2026-11-25' },
    ],

    offers: [
      { offer_id: 'f1', request_id: 'r1', volunteer_id: 'v5', message: 'ملأت هذه الاستمارة كثيرا، يمكننا إنهاؤها في مكالمة قصيرة.', status: 'pending', created_at: '2026-11-27' },
      { offer_id: 'f2', request_id: 'r1', volunteer_id: 'v6', message: 'متاح يوم الاثنين مساء.', status: 'pending', created_at: '2026-11-27' },
    ],

    assignments: {},
    conversations: {},
    feedbacks: [],
    safetyReports: [
      { report_id: 'sr1', reporter_id: 'u7', reported_user_id: 'v4', request_id: 'r2', reviewer_id: null, description: 'تأخر المتطوع عن الموعد دون اعتذار مسبق.', status: 'open', resolution: '', created_at: '2026-11-27', resolved_at: null },
    ],
    audits: [
      { audit_id: 'au1', actor_user_id: 'u5', action: 'approve_organization', target_type: 'organization', target_id: 'o5', outcome: 'approved', occurred_at: '2026-11-19' },
    ],

    // Campus demo places (Mansoura University) + road obstacles
    places: [
      { place_id: 'p1', name: 'كلية الحاسبات والمعلومات — جامعة المنصورة', address: 'الحرم الجامعي، بوابة الجلاء', last_verified_at: '2026-11-20', verification_source: 'فريق همزة وصل', facilities: [1, 2, 3, 4] },
      { place_id: 'p2', name: 'المكتبة المركزية — جامعة المنصورة', address: 'الحرم الجامعي، المبنى الرئيسي', last_verified_at: '2026-11-18', verification_source: 'متطوع موثق', facilities: [1, 2, 3, 5] },
      { place_id: 'p3', name: 'المركز الطبي الجامعي', address: 'شارع الجمهورية، المنصورة', last_verified_at: '2026-11-15', verification_source: 'إدارة الجامعة', facilities: [1, 2, 3] },
    ],
    obstacles: [
      { obstacle_id: 'ob1', reporter_id: 'u1', place_id: 'p1', description: 'أعمال صيانة في الرصيف أمام المدخل الجانبي حتى نهاية الأسبوع.', status: 'active', reported_at: '2026-11-27' },
    ],

    communities: [
      { community_id: 'cm1', name: 'العمل الحر والتوظيف الدامج' },
      { community_id: 'cm2', name: 'تقنيات قارئات الشاشة والوصول' },
      { community_id: 'cm3', name: 'تجارب المتطوعين والمرافقة' },
    ],
    posts: [
      {
        post_id: 'ps1',
        author_id: 'u3',
        community_id: 'cm1',
        body: 'أعلنا اليوم في نوران للبرمجيات عن وظيفة مختبر برمجيات يدوي بنظام هجين في الدور الأرضي مع ساعات عمل مرنة. نرحب بتقديمكم ومشاركة أي تسهيلات تحتاجونها.',
        media_alt: '',
        created_at: '2026-11-28',
        reactions: ['u1', 'u2'],
        comments: [
          { comment_id: 'c1', author_id: 'u1', body: 'شكراً لتوضيح التسهيلات في الإعلان من البداية، هذا يسهّل التقديم كثيراً.', created_at: '2026-11-28' },
        ],
      },
      {
        post_id: 'ps2',
        author_id: 'u2',
        community_id: 'cm3',
        body: 'أتممت اليوم مساعدة رقم 14 عبر المنصة في تعبئة استمارات إلكترونية. التنظيم بالقبول المتبادل قبل المحادثة يجعل التجربة آمنة ومريحة للطرفين.',
        media_alt: '',
        created_at: '2026-11-27',
        reactions: ['u1', 'u4'],
        comments: [],
      },
      {
        post_id: 'ps3',
        author_id: 'u4',
        community_id: 'cm1',
        body: 'تفتح جمعية النور للتأهيل بالمنصورة التسجيل في دورة مهارات الحاسب وقارئات الشاشة مجاناً بدءاً من الأسبوع القادم. يمكنكم الاستفسار من دليل الجمعيات.',
        media_alt: '',
        created_at: '2026-11-26',
        reactions: ['u1'],
        comments: [],
      },
    ],
  }
}
