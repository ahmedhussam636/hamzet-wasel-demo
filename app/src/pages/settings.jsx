import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, X } from 'lucide-react'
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

const GOV_CITIES = {
  الدقهلية: ['المنصورة', 'طلخا', 'ميت غمر', 'السنبلاوين'],
  القاهرة: ['مدينة نصر', 'المعادي', 'التجمع الخامس', 'مصر الجديدة'],
  الجيزة: ['الدقي', 'المهندسين', 'الشيخ زايد', '6 أكتوبر'],
  الإسكندرية: ['سموحة', 'سيدي جابر', 'المنتزه', 'ميامي'],
}

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])
const HOME = { disabled_user: '/jobs', volunteer: '/volunteer', company: '/company', association: '/association', admin: '/admin' }

export default function Settings() {
  const navigate = useNavigate()
  const { db, me, updateAccountSettings, updateProfile, updateVolunteerLocation, withdrawConsent } = useStore()
  const { setNeeds } = useA11y()
  const { toast } = useToast()

  const profile = db.seekerProfiles[me.user_id]
  const volunteer = db.volunteers[me.user_id]
  const hasConsent = db.consents.some(c => c.user_id === me.user_id && !c.withdrawn_at)

  // Default tab: "account" (نبذة عنك، المجالات التي تهمك، مهاراتك)
  const [tab, setTab] = useState('account')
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
      return setVolErr('اختر المحافظة والمدينة لتفعيل المساعدة الميدانية والموقع الجغرافي')
    }
    updateVolunteerLocation(me.user_id, {
      help_mode: fieldEnabled ? 'online_and_field' : 'online_only',
      governorate: fieldEnabled ? volGov : '',
      service_area: fieldEnabled ? volCity : 'عن بُعد',
      distance_km: fieldEnabled ? volDist : 0,
      pin: fieldEnabled ? volPin : null,
    })
    toast(fieldEnabled ? 'تم تفعيل الموقع الجغرافي ونطاق المساعدة الميدانية' : 'تم تحديث نطاق التطوع إلى أونلاين فقط')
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
    toast('تم حفظ إعدادات الحساب بنجاح')
  }

  const setMatching = patch => {
    updateProfile(me.user_id, patch)
    if (patch.need_types) setNeeds(patch.need_types)
    toast('تم تحديث ملف المطابقة وإعادة ترتيب الوظائف', 'info')
  }

  return (
    <div className='grid gap-6'>
      <PageHeader
        title='إعدادات الحساب'
        description='أكمل نبذتك والمجالات التي تهمك ومهاراتك لتحصل على تجربة وترشيحات أدق'
      />

      {/* Tabs: Account Settings vs Role-specific Tab (disabled_user matching / volunteer location) */}
      {(profile || volunteer) && (
        <div role='tablist' aria-label='أقسام الإعدادات' className='flex w-fit flex-wrap gap-1.5 rounded-xl border border-[#172B2C]/14 bg-[#F5E8DF4D] p-1'>
          <button
            type='button'
            role='tab'
            aria-selected={tab === 'account'}
            onClick={() => setTab('account')}
            className={cn(
              'rounded-lg px-4 py-2 text-[14px] font-medium transition-colors',
              tab === 'account' ? 'bg-[#174B4E] text-white shadow-2xs' : 'text-[#595959] hover:text-[#172B2C]',
            )}
          >
            إعدادات الحساب
          </button>
          {profile && (
            <button
              type='button'
              role='tab'
              aria-selected={tab === 'matching'}
              onClick={() => setTab('matching')}
              className={cn(
                'rounded-lg px-4 py-2 text-[14px] font-medium transition-colors',
                tab === 'matching' ? 'bg-[#174B4E] text-white shadow-2xs' : 'text-[#595959] hover:text-[#172B2C]',
              )}
            >
              ملف المطابقة والخصوصية
            </button>
          )}
          {volunteer && (
            <button
              type='button'
              role='tab'
              aria-selected={tab === 'volunteer_location'}
              onClick={() => setTab('volunteer_location')}
              className={cn(
                'rounded-lg px-4 py-2 text-[14px] font-medium transition-colors',
                tab === 'volunteer_location' ? 'bg-[#174B4E] text-white shadow-2xs' : 'text-[#595959] hover:text-[#172B2C]',
              )}
            >
              الموقع الجغرافي ونطاق التطوع
            </button>
          )}
        </div>
      )}

      {/* TAB 1: Account Settings (Bio, Interests, Skills) */}
      {tab === 'account' && (
        <form onSubmit={saveAccount} className={`${cardClass} enter grid gap-6 p-6`}>
          {/* 1. نبذة عنك */}
          <div className='grid gap-2'>
            <div className='flex items-baseline justify-between'>
              <label htmlFor='acc-bio' className='text-[16px] font-semibold text-[#172B2C]'>نبذة عنك</label>
              <span className='text-[12px] tabular-nums text-[#595959]'>{bio.length} / 300</span>
            </div>
            <textarea
              id='acc-bio'
              rows={4}
              maxLength={300}
              value={bio}
              onChange={e => setBio(e.target.value)}
              placeholder='اكتب نبذة مختصرة عن نفسك وخبراتك وما تبحث عنه على همزة وصل...'
              className={fieldClass}
            />
          </div>

          {/* 2. المجالات التي تهمك */}
          <fieldset className='grid gap-3'>
            <legend className='text-[16px] font-semibold text-[#172B2C]'>المجالات التي تهمك</legend>
            <p className='text-[13px] text-[#595959]'>اختر مجالاً واحداً أو أكثر لتخصيص الفرص والمجتمعات المناسبة لك.</p>
            <div className='flex flex-wrap gap-2'>
              {INTEREST_FIELDS.map(field => (
                <Chip
                  key={field}
                  pressed={interests.includes(field)}
                  onClick={() => setInterests(toggle(interests, field))}
                >
                  {field}
                </Chip>
              ))}
            </div>
          </fieldset>

          {/* 3. مهاراتك */}
          <fieldset className='grid gap-3'>
            <legend className='text-[16px] font-semibold text-[#172B2C]'>مهاراتك</legend>
            <p className='text-[13px] text-[#595959]'>أضف مهاراتك الحالية أو اختر من المهارات المقترحة لرفع نسبة توافقك مع الوظائف.</p>

            {/* Current Skills Tags */}
            <div className='flex min-h-[44px] flex-wrap items-center gap-2 rounded-xl border border-[#172B2C]/14 bg-white p-3'>
              {skills.length === 0 ? (
                <span className='text-[13px] text-[#595959]'>لم تُضف مهارات بعد</span>
              ) : (
                skills.map(s => (
                  <span
                    key={s}
                    className='inline-flex items-center gap-1.5 rounded-full bg-[#E3EFEF] px-3 py-1 text-[13px] font-medium text-[#174B4E]'
                  >
                    <bdi>{s}</bdi>
                    <button
                      type='button'
                      aria-label={`إزالة مهارة ${s}`}
                      onClick={() => removeSkill(s)}
                      className='rounded-full p-0.5 hover:bg-[#174B4E]/15'
                    >
                      <X className='size-3.5' />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* Add custom skill */}
            <div className='flex gap-2'>
              <input
                aria-label='أضف مهارة جديدة'
                placeholder='اكتب مهارة جديدة واضغط إضافة...'
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput) } }}
                className={fieldClass}
              />
              <Button type='button' variant='outline' onClick={() => addSkill(skillInput)} disabled={!skillInput.trim()}>
                <Plus className='size-4' /> إضافة
              </Button>
            </div>

            {/* Suggested skills */}
            <div className='grid gap-1.5'>
              <span className='text-[12px] font-medium text-[#595959]'>مهارات مقترحة:</span>
              <div className='flex flex-wrap gap-1.5'>
                {SUGGESTED_SKILLS.filter(s => !skills.includes(s)).map(s => (
                  <button
                    key={s}
                    type='button'
                    onClick={() => addSkill(s)}
                    className='inline-flex items-center gap-1 rounded-full border border-[#172B2C]/16 bg-white px-2.5 py-1 text-[12px] text-[#172B2C] transition-colors hover:border-[#174B4E] hover:text-[#174B4E]'
                  >
                    <Plus className='size-3' /> <bdi>{s}</bdi>
                  </button>
                ))}
              </div>
            </div>
          </fieldset>

          {/* Save Actions */}
          <div className='flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/12 pt-4'>
            <Button type='submit' size='lg'>حفظ إعدادات الحساب</Button>
            <Button type='button' variant='outline' onClick={() => navigate(HOME[me.role])}>
              الانتقال إلى الرئيسية
            </Button>
          </div>
        </form>
      )}

      {/* TAB 2: Matching Profile & Privacy (disabled_user only) */}
      {tab === 'matching' && profile && (
        <div className={`${cardClass} enter grid gap-6 p-6`}>
          <fieldset className='grid gap-3'>
            <legend className='mb-1 text-[15px] font-semibold text-[#172B2C]'>نوع الاحتياج</legend>
            <div className='flex flex-wrap gap-2'>
              {NEED_TYPES.map(n => (
                <Chip key={n.name} pressed={profile.need_types.includes(n.name)} onClick={() => setMatching({ need_types: toggle(profile.need_types, n.name) })}>{n.label}</Chip>
              ))}
            </div>

            <Alert
              tone={hasConsent ? 'success' : 'info'}
              title={hasConsent ? 'حفظ بموافقة منفصلة' : 'تخصيص محلي على الجهاز فقط'}
              action={
                hasConsent && profile.need_types.length > 0 && (
                  <Button variant='destructive' size='sm' onClick={() => setConfirmWithdraw(true)}>
                    سحب الموافقة
                  </Button>
                )
              }
            >
              {hasConsent
                ? 'بيانات احتياجك محفوظة لتحسين مطابقة الوظائف فقط، ولا تظهر لأي شركة على الإطلاق.'
                : 'لم يتم حفظ بيانات الاحتياج على الخادم؛ التخصيصات تبقى على هذا الجهاز فقط.'}
            </Alert>
          </fieldset>

          <fieldset>
            <legend className='mb-3 text-[15px] font-semibold text-[#172B2C]'>تسهيلات إضافية</legend>
            <div className='grid gap-2.5 rounded-xl border border-[#172B2C]/12 bg-white p-4 sm:grid-cols-2'>
              {ACCOMMODATIONS.filter(a => !profile.need_types.includes(a.category)).map(a => (
                <Checkbox
                  key={a.accommodation_id}
                  id={`acc-${a.accommodation_id}`}
                  checked={profile.extra_accommodations.includes(a.accommodation_id)}
                  onChange={() => setMatching({ extra_accommodations: toggle(profile.extra_accommodations, a.accommodation_id) })}
                  label={a.name}
                />
              ))}
            </div>
          </fieldset>

          <div className='grid gap-6 sm:grid-cols-2'>
            <fieldset>
              <legend className='mb-2 text-[15px] font-semibold text-[#172B2C]'>نظام العمل المفضل</legend>
              <div className='flex flex-wrap gap-2'>
                {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => (
                  <Chip key={k} pressed={profile.work_arrangements.includes(k)} onClick={() => setMatching({ work_arrangements: toggle(profile.work_arrangements, k) })}>{v}</Chip>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className='mb-2 text-[15px] font-semibold text-[#172B2C]'>نوع الدوام المفضل</legend>
              <div className='flex flex-wrap gap-2'>
                {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => (
                  <Chip key={k} pressed={profile.employment_types.includes(k)} onClick={() => setMatching({ employment_types: toggle(profile.employment_types, k) })}>{v}</Chip>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      )}

      {/* TAB 3: Volunteer Geographic Location & Field Mode */}
      {tab === 'volunteer_location' && volunteer && (
        <form onSubmit={saveVolunteerLocation} className={`${cardClass} enter grid gap-5 p-6`}>
          <div className='rounded-xl border border-[#172B2C]/14 bg-white p-4'>
            <Toggle
              id='vol-field-toggle'
              checked={fieldEnabled}
              onChange={v => { setFieldEnabled(v); setVolErr('') }}
              label='تفعيل المساعدة الميدانية وتحديد الموقع الجغرافي على الخريطة'
            />
            <p className='mt-2 text-[13px] text-[#595959]'>
              {fieldEnabled
                ? 'يمكنك استقبال طلبات المساعدة الميدانية القريبة من موقعك بالإضافة للمساعدة عن بُعد.'
                : 'حسابك مضبوط حالياً على «أونلاين فقط». فعّل هذا الخيار في أي وقت لإضافة موقعك الجغرافي.'}
            </p>
          </div>

          {fieldEnabled && (
            <div className='enter grid gap-4'>
              <div className='grid gap-4 sm:grid-cols-2'>
                <div className='grid gap-1.5'>
                  <label htmlFor='s-gov' className='text-[14px] font-medium'>المحافظة</label>
                  <select
                    id='s-gov'
                    value={volGov}
                    onChange={e => { setVolGov(e.target.value); setVolCity(''); setVolErr('') }}
                    className={fieldClass}
                  >
                    <option value=''>اختر المحافظة</option>
                    {Object.keys(GOV_CITIES).map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
                <div className='grid gap-1.5'>
                  <label htmlFor='s-city' className='text-[14px] font-medium'>المدينة</label>
                  <select
                    id='s-city'
                    value={volCity}
                    disabled={!volGov}
                    onChange={e => { setVolCity(e.target.value); setVolErr('') }}
                    className={fieldClass}
                  >
                    <option value=''>اختر المدينة</option>
                    {(GOV_CITIES[volGov] || []).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className='grid gap-2 rounded-xl border border-[#172B2C]/14 bg-white p-4'>
                <div className='flex items-center justify-between text-[14px]'>
                  <label htmlFor='s-dist' className='font-medium text-[#172B2C]'>نطاق المسافة المتاحة للتحرك</label>
                  <span className='font-semibold tabular-nums text-[#174B4E]'>{volDist} كم</span>
                </div>
                <input
                  id='s-dist'
                  type='range'
                  min={1}
                  max={30}
                  value={volDist}
                  onChange={e => setVolDist(Number(e.target.value))}
                  className='w-full accent-[#174B4E]'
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

          <div className='flex justify-end border-t border-[#172B2C]/12 pt-4'>
            <Button type='submit' size='lg'>حفظ إعدادات الموقع</Button>
          </div>
        </form>
      )}

      <PopUp
        open={confirmWithdraw}
        onClose={() => setConfirmWithdraw(false)}
        title='سحب الموافقة وحذف بيانات الاحتياج؟'
        description='سيتم حذف نوع الاحتياج المسجل من حسابك فوراً، مع بقاء واجهة الإتاحة قابلة للتخصيص محلياً على جهازك.'
        actions={
          <>
            <Button
              variant='destructive'
              onClick={() => {
                withdrawConsent(me.user_id)
                setConfirmWithdraw(false)
                toast('تم سحب الموافقة وحذف بيانات الاحتياج', 'info')
              }}
            >
              تأكيد الحذف
            </Button>
            <Button variant='outline' onClick={() => setConfirmWithdraw(false)}>إلغاء</Button>
          </>
        }
      />
    </div>
  )
}
