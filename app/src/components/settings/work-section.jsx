import { AsyncState } from '@/components/async-state'
import { Alert } from '@/components/kit'
import { useAsync } from '@/lib/async'
import { employment as employmentApi } from '@/lib/api/endpoints'
import { SettingsSection } from './settings-section'
import { WorkForm } from './work-form'

// Job preferences (disabled users). The API keeps them only while the needs consent is granted.
export function WorkSection({ lookups, consent }) {
  const prefs = useAsync(() => employmentApi.get(), [consent.granted], { enabled: consent.granted })

  return (
    <SettingsSection id='work' title='العمل الذي تبحث عنه' purpose='نرتب الوظائف حسب توافقها مع هذه الاختيارات'>
      {!consent.granted ? (
        <Alert tone='info'>
          {consent.loading
            ? 'جاري التحقق من موافقتك…'
            : 'نحفظ تفضيلات العمل بعد موافقتك على حفظ احتياجاتك في القسم السابق.'}
        </Alert>
      ) : (
        <AsyncState state={prefs} isEmpty={() => false} loadingLabel='جاري تحميل تفضيلات العمل' rows={2}>
          {data => <WorkForm lookups={lookups} initial={data || {}} onSaved={d => { if (d && typeof d === 'object') prefs.setData(d) }} />}
        </AsyncState>
      )}
    </SettingsSection>
  )
}
