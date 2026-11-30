import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Lock, Plus, X } from 'lucide-react'
import {
  ACCOMMODATIONS, EMPLOYMENT_TYPES, INTEREST_FIELDS, NEED_TYPES,
  SUGGESTED_SKILLS, WORK_ARRANGEMENTS,
} from '@/lib/data'
import { useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, PageHeader, PopUp, Toggle, cardClass, fieldClass } from '@/components/kit'
import { InteractiveLocationMap } from '@/components/onboarding-widgets'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { AccountSection, OrganizationSection, PasswordSection, SessionSection } from '@/pages/settings-account'

const GOV_CITIES = {
  الدقهلية: ['المنصورة', 'طلخا', 'ميت غمر', 'السنبلاوين'],
  القاهرة: ['مدينة نصر', 'المعادي', 'التجمع الخامس', 'مصر الجديدة'],
  الجيزة: ['الدقي', 'المهندسين', 'الشيخ زايد', '6 أكتوبر'],
  الإسكندرية: ['سموحة', 'سيدي جابر', 'المنتزه', 'ميامي'],
}

// A real seed job (j2), drawn with the display settings in effect on this device
const SAMPLE_JOB = { title: 'مختبر برمجيات يدوي', org: 'نوران للبرمجيات، القاهرة' }

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])
const HOME = { disabled_user: '/jobs', volunteer: '/volunteer', company: '/company', association: '/association', admin: '/admin' }
const field = cn(fieldClass, 'min-h-11')
const legendClass = 'text-[15px] font-semibold text-[#172B2C]'
const hintClass = 'mt-1 text-[14px] leading-[1.6] text-[#595959]'

// One settings section: a heading, a one-line purpose, then its fields
function Section({ id, title, purpose, note, as: Tag = 'section', className, children, ...rest }) {
  return (
    <Tag id={id} aria-labelledby={`${id}-title`} className={cn(cardClass, 'scroll-mt-24 p-5 sm:p-6', className)} {...rest}>
      <header className='flex flex-wrap items-start justify-between gap-x-6 gap-y-2 border-b border-[#172B2C]/10 pb-5'>
        <div className='min-w-0'>
          <h2 id={`${id}-title`} tabIndex={-1} className='text-[20px] font-semibold leading-[1.4] text-[#172B2C] outline-none'>{title}</h2>
          <p className='mt-1 max-w-[60ch] text-[15px] leading-[1.7] text-[#595959]'>{purpose}</p>
        </div>
        {note}
      </header>
      <div className='mt-6 grid gap-8'>{children}</div>
    </Tag>
  )
}

function AutoSaveNote() {
  return (
    <p className='flex items-center gap-1.5 text-[13px] text-[#595959]'>
      <Check className='size-4 text-[#174B4E]' aria-hidden='true' />
      تُحفظ اختياراتك فور تغييرها
    </p>
  )
}

// Shows plainly what the current display settings do, using the values actually applied
function DisplayEffect({ resolved }) {
  const hc = resolved.highContrast
  const ink = hc ? '#000000' : '#172B2C'
  const sub = hc ? '#172B2C' : '#595959'
  const rows = [
    ['حجم الخط', `${resolved.fontSize} بكسل`, resolved.fontSize > 16],
    ['التباين', hc ? 'عالٍ' : 'قياسي', hc],
    ['الأزرار', resolved.largeTargets ? 'أكبر للمس' : 'قياسية', resolved.largeTargets],
    ['الحركة', resolved.reducedMotion ? 'مخفّضة' : 'قياسية', resolved.reducedMotion],
  ]
  return (
    <div className='grid gap-3'>
      <div>
        <h3 className={legendClass}>هكذا تظهر لك المنصة على هذا الجهاز</h3>
        <p className={hintClass}>تتغير طريقة العرض مع نوع الاحتياج، ويمكنك ضبطها يدوياً من زر «الإتاحة» أسفل الشاشة.</p>
      </div>
      <div className='grid items-start gap-5 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]'>
        <div
          aria-hidden='true'
          className='rounded-2xl bg-white p-5'
          style={{ fontSize: resolved.fontSize, border: `${hc ? 2 : 1}px solid ${hc ? '#172B2C' : 'rgba(23,43,44,0.14)'}` }}
        >
          <p style={{ fontSize: '1.125em', fontWeight: 600, color: ink, lineHeight: 1.4 }}>{SAMPLE_JOB.title}</p>
          <p style={{ fontSize: '0.8125em', color: sub, marginTop: '0.25em' }}>{SAMPLE_JOB.org}</p>
          <span
            className='inline-flex items-center justify-center rounded-lg bg-[#174B4E] font-medium text-white'
            style={{ marginTop: '1em', minHeight: resolved.largeTargets ? 48 : 36, paddingInline: resolved.largeTargets ? '1.5em' : '1em', fontSize: '0.875em', outline: hc ? '2px solid #000' : 'none', outlineOffset: 2 }}
          >
            تقديم الآن
          </span>
        </div>
        <dl aria-live='polite'>
          {rows.map(([label, value, on]) => (
            <div key={label} className='flex items-baseline justify-between gap-3 border-b border-[#172B2C]/10 py-2.5 last:border-b-0'>
              <dt className='text-[14px] text-[#595959]'>{label}</dt>
              <dd className={cn('text-[14px]', on ? 'font-semibold text-[#174B4E]' : 'text-[#172B2C]')}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}

export default function Settings() {
  const navigate = useNavigate()
  const { db, me, updateAccountSettings, updateProfile, updateVolunteerLocation, withdrawConsent } = useStore()
  const { resolved, setNeeds } = useA11y()
  const { toast } = useToast()

  const profile = db.seekerProfiles[me.user_id]
  const volunteer = db.volunteers[me.user_id]
  const hasConsent = db.consents.some(c => c.user_id === me.user_id && !c.withdrawn_at)

  const [bio, setBio] = useState(me.bio || '')
  const [interests, setInterests] = useState(me.interests || [])
  const [skills, setSkills] = useState(profile?.skills || me.skills || [])
  const [skillInput, setSkillInput] = useState('')
  const [confirmWithdraw, setConfirmWithdraw] = useState(false)

  // Volunteer location & field mode settings
  const [fieldEnabled, setFieldEnabled] = useState(volunteer?.help_mode === 'online_and_field')
  const [volGov, setVolGov] = useState(volunteer?.governorate || '')
  const [volCity, setVolCity] = useState(volunteer?.service_area && volunteer.service_area !== 'عن بُعد' ? volunteer.service_area : '')
  const [volDist, setVolDist] = useState(volunteer?.distance_km || 5)
  const [volPin, setVolPin] = useState(volunteer?.pin || { x: 50, y: 50, lat: 31.0409, lng: 31.3785 })
  const [volErr, setVolErr] = useState('')

  const saveVolunteerLocation = e => {
    e.preventDefault()
    setVolErr('')
    if (fieldEnabled && (!volGov || !volCity)) {
      return setVolErr('اختر المحافظة والمدينة أولاً، ثم احفظ نطاق التطوع')
    }
    updateVolunteerLocation(me.user_id, {
      help_mode: fieldEnabled ? 'online_and_field' : 'online_only',
      governorate: fieldEnabled ? volGov : '',
      service_area: fieldEnabled ? volCity : 'عن بُعد',
      distance_km: fieldEnabled ? volDist : 0,
      pin: fieldEnabled ? volPin : null,
    })
    toast(fieldEnabled ? 'تم حفظ نطاق التطوع: عن بُعد وميدانياً' : 'تم حفظ نطاق التطوع: عن بُعد فقط')
  }

  const addSkill = raw => {
    const val = raw.trim()
    if (!val || skills.includes(val)) return
    setSkills(s => [...s, val])
    setSkillInput('')
  }

  const removeSkill = s => setSkills(prev => prev.filter(x => x !== s))

  const saveAccount = e => {
    e.preventDefault()
    updateAccountSettings(me.user_id, { bio: bio.trim(), interests, skills })
    toast('تم حفظ الملف الشخصي')
  }

  const setMatching = patch => {
    updateProfile(me.user_id, patch)
    if (patch.need_types) setNeeds(patch.need_types)
    toast('تم حفظ اختيارك وإعادة ترتيب الوظائف', 'info')
  }

  const org = db.organizations.find(o => o.owner_user_id === me.user_id)
  const hasProfileSection = me.role === 'disabled_user' || me.role === 'volunteer'
  const sections = [
    { id: 'account', label: 'بيانات الحساب' },
    ...(org ? [{ id: 'organization', label: org.organization_type === 'company' ? 'ملف الشركة' : 'ملف الجمعية' }] : []),
    ...(hasProfileSection ? [{ id: 'profile', label: 'الملف الشخصي' }] : []),
    ...(profile ? [{ id: 'needs', label: 'احتياجاتك وطريقة العرض' }, { id: 'work', label: 'العمل الذي تبحث عنه' }] : []),
    ...(volunteer ? [{ id: 'volunteering', label: 'نطاق التطوع' }] : []),
    { id: 'security', label: 'كلمة المرور' },
    { id: 'session', label: 'الخروج وحذف الحساب' },
  ]
  const description = {
    disabled_user: 'بيانات حسابك، ونبذتك ومهاراتك، واحتياجاتك والعمل الذي تبحث عنه',
    volunteer: 'بيانات حسابك، ونبذتك ومهاراتك، ونطاق التطوع',
    company: 'بيانات حسابك وملف الشركة الذي يراه الباحثون عن عمل',
    association: 'بيانات حسابك وملف الجمعية الذي يظهر في الدليل',
    admin: 'بيانات حساب الإدارة وكلمة المرور',
  }[me.role]

  const goTo = id => {
    const el = document.getElementById(id)
    if (!el) return
    const reduce = resolved.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    document.getElementById(`${id}-title`)?.focus({ preventScroll: true })
  }

  return (
    <div className='grid gap-8'>
      <PageHeader
        title='إعدادات الحساب'
        description={description}
      />

      <div className={cn('grid items-start gap-8', sections.length > 1 && 'xl:grid-cols-[minmax(0,1fr)_184px] xl:gap-10')}>
        <div className='grid min-w-0 gap-8'>
          <AccountSection />
          {org && <OrganizationSection org={org} />}

          {/* Profile: bio, interests, skills (people, not organizations) */}
          {hasProfileSection && (
          <Section
            as='form'
            id='profile'
            onSubmit={saveAccount}
            title='الملف الشخصي'
            purpose='نبذة قصيرة عنك والمجالات التي تهمك ومهاراتك، ونعتمد عليها في ترشيح ما يناسبك'
          >
            <div className='grid gap-2'>
              <div className='flex items-baseline justify-between gap-3'>
                <label htmlFor='acc-bio' className={legendClass}>نبذة عنك</label>
                <span className='text-[13px] tabular-nums text-[#595959]'>{bio.length} من 300</span>
              </div>
              <textarea
                id='acc-bio'
                rows={4}
                maxLength={300}
                value={bio}
                onChange={e => setBio(e.target.value)}
                placeholder='اكتب في سطرين من أنت وما الذي تبحث عنه على همزة وصل'
                className={cn(fieldClass, 'leading-[1.7]')}
              />
            </div>

            <fieldset>
              <legend className={legendClass}>المجالات التي تهمك</legend>
              <p className={hintClass}>اختر مجالاً واحداً أو أكثر لنعرض لك الفرص المناسبة.</p>
              <div className='mt-3 flex flex-wrap gap-2'>
                {INTEREST_FIELDS.map(f => (
                  <Chip key={f} pressed={interests.includes(f)} onClick={() => setInterests(toggle(interests, f))}>{f}</Chip>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className={legendClass}>مهاراتك</legend>
              <p className={hintClass}>كلما أضفت مهاراتك بدقة زادت نسبة توافقك مع الوظائف.</p>

              <div className='mt-3 flex min-h-14 flex-wrap items-center gap-2 rounded-xl border border-[#172B2C]/14 bg-white p-2.5'>
                {skills.length === 0 ? (
                  <span className='px-1.5 text-[14px] text-[#595959]'>لم تُضف مهارات بعد</span>
                ) : (
                  skills.map(s => (
                    <button
                      key={s}
                      type='button'
                      aria-label={`إزالة مهارة ${s}`}
                      onClick={() => removeSkill(s)}
                      className='group inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#E3EFEF] ps-3.5 pe-2.5 text-[14px] font-medium text-[#174B4E] transition-colors hover:bg-[#D4E6E6] focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
                    >
                      <bdi>{s}</bdi>
                      <X className='size-4 opacity-70 group-hover:opacity-100' aria-hidden='true' />
                    </button>
                  ))
                )}
              </div>

              <label htmlFor='acc-skill' className='mt-5 block text-[14px] font-medium text-[#172B2C]'>أضف مهارة</label>
              <div className='mt-2 flex gap-2'>
                <input
                  id='acc-skill'
                  placeholder='اكتب مهارة ثم اضغط «إضافة»'
                  value={skillInput}
                  onChange={e => setSkillInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput) } }}
                  className={field}
                />
                <Button type='button' variant='outline' size='lg' className='shrink-0' onClick={() => addSkill(skillInput)} disabled={!skillInput.trim()}>
                  <Plus className='size-4' aria-hidden='true' /> إضافة
                </Button>
              </div>

              {SUGGESTED_SKILLS.some(s => !skills.includes(s)) && (
                <div className='mt-4'>
                  <p className='text-[13px] font-medium text-[#595959]'>مهارات مقترحة</p>
                  <div className='mt-2 flex flex-wrap gap-2'>
                    {SUGGESTED_SKILLS.filter(s => !skills.includes(s)).map(s => (
                      <button
                        key={s}
                        type='button'
                        aria-label={`إضافة مهارة ${s}`}
                        onClick={() => addSkill(s)}
                        className='inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-dashed border-[#172B2C]/25 bg-white px-3 text-[14px] text-[#172B2C] transition-colors hover:border-[#174B4E] hover:text-[#174B4E] focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
                      >
                        <Plus className='size-4 text-[#174B4E]' aria-hidden='true' /> <bdi>{s}</bdi>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </fieldset>

            <div className='flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/10 pt-5'>
              <Button type='submit' size='lg'>حفظ الملف الشخصي</Button>
              <Button type='button' variant='ghost' size='lg' onClick={() => navigate(HOME[me.role])}>
                الانتقال إلى الرئيسية
              </Button>
            </div>
          </Section>
          )}

          {/* 2. Needs, display effect and privacy (job seeker only) */}
          {profile && (
            <Section
              id='needs'
              title='احتياجاتك وطريقة العرض'
              purpose='نضبط بها عرض المنصة لك، ونقدّم الوظائف التي توفر التسهيلات المناسبة'
              note={<AutoSaveNote />}
            >
              <fieldset>
                <legend className={legendClass}>نوع الاحتياج</legend>
                <p className={hintClass}>اختر كل ما ينطبق عليك.</p>
                <div className='mt-3 flex flex-wrap gap-2'>
                  {NEED_TYPES.map(n => (
                    <Chip key={n.name} pressed={profile.need_types.includes(n.name)} onClick={() => setMatching({ need_types: toggle(profile.need_types, n.name) })}>{n.label}</Chip>
                  ))}
                </div>
              </fieldset>

              <DisplayEffect resolved={resolved} />

              <div role='status' className='flex flex-wrap items-start justify-between gap-4 rounded-xl bg-[#FAF6F2] p-4 sm:p-5'>
                <div className='flex min-w-0 flex-1 basis-72 items-start gap-3'>
                  <Lock className='mt-1 size-[18px] shrink-0 text-[#C8401A]' aria-hidden='true' />
                  <div className='min-w-0'>
                    <p className='text-[15px] font-semibold text-[#172B2C]'>{hasConsent ? 'محفوظة بموافقتك المنفصلة' : 'محفوظة على هذا الجهاز فقط'}</p>
                    <p className='mt-1 max-w-[56ch] text-[14px] leading-[1.7] text-[#595959]'>
                      {hasConsent
                        ? 'نستخدم بيانات احتياجك لتحسين مطابقة الوظائف فقط، ولا تظهر لأي شركة.'
                        : 'لم نحفظ بيانات احتياجك على الخادم، وتبقى تخصيصاتك على هذا الجهاز فقط.'}
                    </p>
                  </div>
                </div>
                {hasConsent && profile.need_types.length > 0 && (
                  <Button variant='outline' className='h-10 border-[#D93E39]/40 px-4 text-[#D93E39] hover:border-[#D93E39] hover:bg-[#D93E39]/8' onClick={() => setConfirmWithdraw(true)}>
                    سحب الموافقة
                  </Button>
                )}
              </div>
            </Section>
          )}

          {/* 3. Work preferences (job seeker only) */}
          {profile && (
            <Section
              id='work'
              title='العمل الذي تبحث عنه'
              purpose='نرتب الوظائف حسب توافقها مع هذه الاختيارات'
              note={<AutoSaveNote />}
            >
              <fieldset>
                <legend className={legendClass}>تسهيلات إضافية</legend>
                <p className={hintClass}>تسهيلات لا يشملها نوع احتياجك، نضيفها إلى ما نبحث عنه في الوظائف.</p>
                <div className='mt-3 grid gap-x-6 rounded-xl border border-[#172B2C]/12 px-4 py-2 sm:grid-cols-2'>
                  {ACCOMMODATIONS.filter(a => !profile.need_types.includes(a.category)).map(a => (
                    <Checkbox
                      key={a.accommodation_id}
                      id={`acc-${a.accommodation_id}`}
                      className='min-h-11 py-2.5 text-[15px]'
                      checked={profile.extra_accommodations.includes(a.accommodation_id)}
                      onChange={() => setMatching({ extra_accommodations: toggle(profile.extra_accommodations, a.accommodation_id) })}
                      label={a.name}
                    />
                  ))}
                </div>
              </fieldset>

              <div className='grid gap-8 sm:grid-cols-2 sm:gap-6'>
                <fieldset>
                  <legend className={cn(legendClass, 'mb-3')}>نظام العمل المفضل</legend>
                  <div className='flex flex-wrap gap-2'>
                    {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => (
                      <Chip key={k} pressed={profile.work_arrangements.includes(k)} onClick={() => setMatching({ work_arrangements: toggle(profile.work_arrangements, k) })}>{v}</Chip>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className={cn(legendClass, 'mb-3')}>نوع الدوام المفضل</legend>
                  <div className='flex flex-wrap gap-2'>
                    {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => (
                      <Chip key={k} pressed={profile.employment_types.includes(k)} onClick={() => setMatching({ employment_types: toggle(profile.employment_types, k) })}>{v}</Chip>
                    ))}
                  </div>
                </fieldset>
              </div>
            </Section>
          )}

          {/* 4. Volunteer reach: remote only, or field help within a distance */}
          {volunteer && (
            <Section
              as='form'
              id='volunteering'
              onSubmit={saveVolunteerLocation}
              title='نطاق التطوع'
              purpose='حدد هل تساعد عن بُعد فقط أم ميدانياً أيضاً، والمسافة التي يمكنك التحرك فيها'
            >
              <div className='rounded-xl border border-[#172B2C]/12 p-4'>
                <Toggle
                  id='vol-field-toggle'
                  checked={fieldEnabled}
                  onChange={v => { setFieldEnabled(v); setVolErr('') }}
                  label='المساعدة الميدانية بالإضافة إلى المساعدة عن بُعد'
                />
                <p className='mt-2 text-[14px] leading-[1.6] text-[#595959]'>
                  {fieldEnabled
                    ? 'تصلك طلبات المساعدة الميدانية القريبة من موقعك، بالإضافة إلى طلبات المساعدة عن بُعد.'
                    : 'حسابك مضبوط حالياً على المساعدة عن بُعد فقط. فعّل هذا الخيار في أي وقت لإضافة موقعك.'}
                </p>
              </div>

              {fieldEnabled && (
                <div className='enter grid gap-6'>
                  <div className='grid gap-4 sm:grid-cols-2'>
                    <div className='grid gap-2'>
                      <label htmlFor='s-gov' className='text-[15px] font-medium text-[#172B2C]'>المحافظة</label>
                      <select
                        id='s-gov'
                        value={volGov}
                        onChange={e => { setVolGov(e.target.value); setVolCity(''); setVolErr('') }}
                        className={field}
                      >
                        <option value=''>اختر المحافظة</option>
                        {Object.keys(GOV_CITIES).map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                    <div className='grid gap-2'>
                      <label htmlFor='s-city' className='text-[15px] font-medium text-[#172B2C]'>المدينة</label>
                      <select
                        id='s-city'
                        value={volCity}
                        disabled={!volGov}
                        onChange={e => { setVolCity(e.target.value); setVolErr('') }}
                        className={cn(field, 'disabled:bg-[#172B2C]/4 disabled:text-[#595959]')}
                      >
                        <option value=''>{volGov ? 'اختر المدينة' : 'اختر المحافظة أولاً'}</option>
                        {(GOV_CITIES[volGov] || []).map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className='grid gap-1'>
                    <div className='flex items-baseline justify-between gap-3'>
                      <label htmlFor='s-dist' className='text-[15px] font-medium text-[#172B2C]'>أقصى مسافة يمكنك التحرك فيها</label>
                      <span className='text-[15px] font-semibold tabular-nums text-[#174B4E]'>{volDist} كم</span>
                    </div>
                    <input
                      id='s-dist'
                      type='range'
                      min={1}
                      max={30}
                      value={volDist}
                      onChange={e => setVolDist(Number(e.target.value))}
                      className='h-10 w-full accent-[#174B4E]'
                    />
                  </div>

                  <InteractiveLocationMap
                    pin={volPin}
                    onChange={setVolPin}
                    radiusKm={volDist}
                    areaLabel={volGov && volCity ? `${volGov} - ${volCity}` : 'اختر المحافظة والمدينة'}
                  />
                </div>
              )}

              {volErr && <Alert tone='error'>{volErr}</Alert>}

              <div className='border-t border-[#172B2C]/10 pt-5'>
                <Button type='submit' size='lg'>حفظ نطاق التطوع</Button>
              </div>
            </Section>
          )}
          <PasswordSection />
          <SessionSection />
        </div>

        {sections.length > 1 && (
          <nav aria-label='أقسام الإعدادات' className='sticky top-24 hidden xl:block'>
            <p className='text-[13px] text-[#595959]'>في هذه الصفحة</p>
            <ul className='mt-2 grid border-s border-[#172B2C]/12'>
              {sections.map(s => (
                <li key={s.id}>
                  <button
                    type='button'
                    onClick={() => goTo(s.id)}
                    className='-ms-px flex min-h-10 w-full items-center border-s-2 border-transparent ps-4 text-start text-[14px] text-[#172B2C] transition-colors hover:border-[#174B4E] hover:text-[#174B4E] focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      <PopUp
        open={confirmWithdraw}
        onClose={() => setConfirmWithdraw(false)}
        title='سحب الموافقة وحذف بيانات الاحتياج؟'
        description='نحذف نوع الاحتياج المسجل في حسابك فوراً. يبقى بإمكانك ضبط طريقة العرض على هذا الجهاز من زر «الإتاحة».'
        actions={
          <>
            <Button
              variant='destructive'
              size='lg'
              onClick={() => {
                withdrawConsent(me.user_id)
                setConfirmWithdraw(false)
                toast('تم سحب الموافقة وحذف بيانات الاحتياج', 'info')
              }}
            >
              سحب الموافقة وحذف البيانات
            </Button>
            <Button variant='outline' size='lg' onClick={() => setConfirmWithdraw(false)}>إلغاء</Button>
          </>
        }
      />
    </div>
  )
}
