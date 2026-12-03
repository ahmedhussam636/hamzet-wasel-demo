import { AsyncState } from '@/components/async-state'
import { useAsync } from '@/lib/async'
import { volunteer as volunteerApi } from '@/lib/api/endpoints'
import { SettingsSection } from './settings-section'
import { VolunteerForm } from './volunteer-form'

// Volunteer reach: remote only, or field help within a distance
export function VolunteerSection({ lookups }) {
  const state = useAsync(async () => {
    const [profile, location] = await Promise.all([
      volunteerApi.profile(),
      // No saved location yet is not an error
      volunteerApi.location().catch(err => { if (err?.status === 404) return null; throw err }),
    ])
    return { profile: profile || {}, location: location || {} }
  }, [])

  return (
    <SettingsSection
      id='volunteering'
      title='نطاق التطوع'
      purpose='حدد هل تساعد عن بُعد فقط أم ميدانياً أيضاً، والمسافة التي يمكنك التحرك فيها'
    >
      <AsyncState state={state} loadingLabel='جاري تحميل نطاق التطوع' rows={2}>
        {data => <VolunteerForm lookups={lookups} profile={data.profile} location={data.location} onSaved={state.reload} />}
      </AsyncState>
    </SettingsSection>
  )
}
