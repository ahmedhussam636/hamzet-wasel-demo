import { PageHeader } from '@/components/kit'
import {
  AccountSection, OrganizationSection, PasswordSection, SessionSection, TwoFactorSection, VerificationSection,
} from '@/components/settings/account'
import { useNeedsConsent } from '@/components/settings/hooks'
import { LookupsGate } from '@/components/settings/lookups-gate'
import { NeedsSection } from '@/components/settings/needs-section'
import { ProfileSection } from '@/components/settings/profile-section'
import { SettingsNav } from '@/components/settings/settings-nav'
import { ROLE_DESCRIPTION } from '@/components/settings/utils'
import { VolunteerSection } from '@/components/settings/volunteer-section'
import { WorkSection } from '@/components/settings/work-section'
import { useStore } from '@/lib/store'

export default function Settings() {
  const { me } = useStore()
  const isSeeker = me.role === 'disabled_user'
  const isVolunteer = me.role === 'volunteer'
  const isOrg = me.role === 'company' || me.role === 'association'
  const hasProfile = isSeeker || isVolunteer
  const consent = useNeedsConsent(isSeeker)

  const sections = [
    { id: 'account', label: 'بيانات الحساب' },
    ...(isOrg ? [{ id: 'organization', label: me.role === 'company' ? 'ملف الشركة' : 'ملف الجمعية' }] : []),
    ...(hasProfile ? [{ id: 'profile', label: 'الملف الشخصي' }] : []),
    ...(isSeeker ? [{ id: 'needs', label: 'احتياجاتك وطريقة العرض' }, { id: 'work', label: 'العمل الذي تبحث عنه' }] : []),
    ...(isVolunteer ? [{ id: 'volunteering', label: 'نطاق التطوع' }] : []),
    { id: 'verification', label: 'توثيق البريد والهاتف' },
    { id: 'security', label: 'كلمة المرور' },
    { id: 'two-factor', label: 'المصادقة الثنائية' },
    { id: 'session', label: 'الخروج وحذف الحساب' },
  ]

  return (
    <div className='grid gap-8'>
      <PageHeader title='إعدادات الحساب' description={ROLE_DESCRIPTION[me.role]} />

      <div className='grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_184px] xl:gap-10'>
        <div className='grid min-w-0 gap-8'>
          <AccountSection />
          {isOrg && <OrganizationSection isCompany={me.role === 'company'} />}

          {hasProfile && (
            <LookupsGate>
              {lookups => (
                <>
                  <ProfileSection lookups={lookups} />
                  {isSeeker && <NeedsSection lookups={lookups} consent={consent} />}
                  {isSeeker && <WorkSection lookups={lookups} consent={consent} />}
                  {isVolunteer && <VolunteerSection lookups={lookups} />}
                </>
              )}
            </LookupsGate>
          )}

          <VerificationSection />
          <PasswordSection />
          <TwoFactorSection />
          <SessionSection />
        </div>

        <SettingsNav sections={sections} />
      </div>
    </div>
  )
}
