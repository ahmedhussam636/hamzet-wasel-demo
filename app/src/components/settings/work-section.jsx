import { AsyncState } from '@/components/async-state'
import { Alert } from '@/components/kit'
import { Spinner } from '@/components/ui/spinner'
import { useAsync } from '@/lib/async'
import { employment as employmentApi } from '@/lib/api/endpoints'
import { pick } from '@/lib/api/normalize'
import { patchOnboardingSnapshot, readOnboardingSnapshot } from '@/lib/onboarding-prefs'
import { useStore } from '@/lib/store'
import { SettingsSection } from './settings-section'
import { WorkForm } from './work-form'

// Job preferences (disabled users). The API keeps them only while the needs consent is granted.
export function WorkSection({ lookups, consent }) {
  const { me } = useStore()
  const prefs = useAsync(() => employmentApi.get(), [consent.granted], { enabled: consent.granted })
  const snapshot = readOnboardingSnapshot(me?.user_id)

  const mergeWithOnboarding = data => {
    const base = data && typeof data === 'object' ? data : {}
    if (!snapshot) return base
    const serverAcc = pick(base, 'accommodations')
    const hasServerAcc = Array.isArray(serverAcc) && serverAcc.length > 0
    return {
      ...base,
      workArrangement: pick(base, 'workArrangement') ?? snapshot.workArrangement ?? null,
      employmentType: pick(base, 'employmentType') ?? snapshot.employmentType ?? null,
      accommodations: hasServerAcc
        ? serverAcc
        : (snapshot.accommodationIds || []).map(id => ({ id })),
    }
  }

  return (
    <SettingsSection id='work' title='العمل الذي تبحث عنه' purpose='نرتب الوظائف حسب توافقها مع هذه الاختيارات'>
      {!consent.granted ? (
        <Alert tone='info'>
          {consent.loading
            ? <span role='status' className='flex items-center gap-2'><Spinner className='size-4 text-[#174B4E]' aria-hidden='true' />جاري التحقق من موافقتك…</span>
            : 'نحفظ تفضيلات العمل بعد موافقتك على حفظ احتياجاتك في القسم السابق.'}
        </Alert>
      ) : (
        <AsyncState state={prefs} isEmpty={() => false} loadingLabel='جاري تحميل تفضيلات العمل' rows={2}>
          {data => (
            <WorkForm
              lookups={lookups}
              initial={mergeWithOnboarding(data)}
              onSaved={d => {
                patchOnboardingSnapshot(me?.user_id, {
                  workArrangement: null,
                  employmentType: null,
                  accommodationIds: [],
                })
                if (d && typeof d === 'object') prefs.setData(d)
              }}
            />
          )}
        </AsyncState>
      )}
    </SettingsSection>
  )
}
