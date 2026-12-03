import { AsyncState } from '@/components/async-state'
import { useAsync } from '@/lib/async'
import { organization as organizationApi } from '@/lib/api/endpoints'
import { useLookups } from '@/lib/lookups'
import { SettingsSection } from '../settings-section'
import { OrganizationForm } from './organization-form'

// The company / association profile shown to job seekers and in the directory
export function OrganizationSection({ isCompany }) {
  const { cities } = useLookups()
  const state = useAsync(() => organizationApi.get(), [])
  const merge = patch => state.setData(d => ({ ...(d || {}), ...patch }))

  return (
    <SettingsSection
      id='organization'
      title={isCompany ? 'ملف الشركة' : 'ملف الجمعية'}
      purpose={isCompany ? 'يظهر للباحثين عن عمل مع كل وظيفة تنشرها' : 'يظهر للمستفيدين في دليل الجمعيات'}
    >
      <AsyncState state={state} empty='لم نجد ملف الجهة المرتبط بحسابك.' loadingLabel='جاري تحميل ملف الجهة' rows={2}>
        {org => <OrganizationForm org={org} isCompany={isCompany} cities={cities.map(c => c.name)} onChange={merge} />}
      </AsyncState>
    </SettingsSection>
  )
}
