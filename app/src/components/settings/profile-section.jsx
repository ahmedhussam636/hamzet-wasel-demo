import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert } from '@/components/kit'
import { MultiSelect } from '@/components/arc/multi-select/multi-select'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { me as meApi, profile as profileApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { HOME } from '@/lib/routes'
import { useStore } from '@/lib/store'
import { SectionActions, SettingsSection } from './settings-section'
import { SkillsEditor } from './skills-editor'
import { legendClass } from './utils'

const BIO_MAX = 300

// Bio, interests and skills (people, not organizations). Rendered once lookups are ready.
export function ProfileSection({ lookups }) {
  const navigate = useNavigate()
  const { me, patchMe, refreshMe } = useStore()
  const { toast } = useToast()
  const [bio, setBio] = useState(me.bio || '')
  const [interests, setInterests] = useState(() => lookups.interestIds(me.interests))
  const [skills, setSkills] = useState(() => lookups.skillIds(me.skills))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async e => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setError('')
    try {
      await meApi.patchSettings({ bio: bio.trim() })
      await Promise.all([profileApi.setInterests(interests), profileApi.setSkills(skills)])
      patchMe({
        bio: bio.trim(),
        interests: interests.map(id => lookups.interest_fields.find(f => f.id === id)?.name).filter(Boolean),
        skills: skills.map(lookups.skillName),
      })
      refreshMe().catch(() => {})
      toast('تم حفظ الملف الشخصي')
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <SettingsSection
      as='form'
      id='profile'
      onSubmit={save}
      title='الملف الشخصي'
      purpose='نبذة قصيرة عنك والمجالات التي تهمك ومهاراتك، ونعتمد عليها في ترشيح ما يناسبك'
    >
      <Field>
        <div className='flex items-baseline justify-between gap-3'>
          <FieldLabel htmlFor='acc-bio' className={legendClass}>نبذة عنك</FieldLabel>
          <FieldDescription className='tabular-nums'>{bio.length} من {BIO_MAX}</FieldDescription>
        </div>
        <Textarea
          id='acc-bio'
          rows={4}
          maxLength={BIO_MAX}
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder='اكتب في سطرين من أنت وما الذي تبحث عنه على همزة وصل'
        />
      </Field>

      <div className='max-w-xl'>
        <MultiSelect
          label='المجالات التي تهمك'
          description='اختر مجالاً واحداً أو أكثر لنعرض لك الفرص المناسبة.'
          placeholder='اختر المجالات'
          options={lookups.interest_fields.filter(f => f.id != null).map(f => ({ value: f.id, label: f.name }))}
          value={interests}
          onValueChange={setInterests}
          maxVisible={3}
        />
      </div>

      <SkillsEditor lookups={lookups} value={skills} onChange={setSkills} />

      {error && <Alert tone='error'>{error}</Alert>}

      <SectionActions>
        <Button type='submit' size='lg' loading={busy}>حفظ الملف الشخصي</Button>
        <Button type='button' variant='ghost' size='lg' onClick={() => navigate(HOME[me.role] || '/')}>
          الانتقال إلى الرئيسية
        </Button>
      </SectionActions>
    </SettingsSection>
  )
}
