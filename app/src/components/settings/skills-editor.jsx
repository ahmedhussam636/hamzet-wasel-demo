import { useId, useState } from 'react'
import { Plus } from 'lucide-react'
import { TagInput } from '@/components/arc/tag-input/tag-input'
import { hintClass, legendClass } from './utils'

// Skills picked from the server catalogue, as tags (uiarc TagInput).
// value / onChange carry catalogue ids; the tags show their names.
export function SkillsEditor({ lookups, value, onChange }) {
  const listId = useId()
  const [error, setError] = useState('')

  const resolve = v => lookups.skillIds([v])[0]
  const names = value.map(id => lookups.skillName(id))

  const setNames = next => {
    const ids = []
    let unknown = ''
    for (const name of next) {
      const id = resolve(String(name).trim())
      if (id === undefined) unknown = name
      else if (!ids.includes(id)) ids.push(id)
    }
    setError(unknown ? `«${unknown}» ليست في قائمة المهارات. اختر مهارة من القائمة المقترحة أثناء الكتابة` : '')
    onChange(ids)
  }

  const add = id => {
    setError('')
    if (!value.includes(id)) onChange([...value, id])
  }

  const suggested = lookups.suggested_skills
    .map(s => ({ id: resolve(s.id ?? s.name) ?? resolve(s.name), name: s.name }))
    .filter(s => s.id !== undefined && !value.includes(s.id))

  return (
    <fieldset>
      <legend className={legendClass}>مهاراتك</legend>
      <p className={hintClass}>كلما أضفت مهاراتك بدقة زادت نسبة توافقك مع الوظائف.</p>

      <div className='mt-3'>
        <TagInput
          id='acc-skill'
          label='أضف مهارة'
          value={names}
          onValueChange={setNames}
          list={listId}
          maxLength={80}
          placeholder={names.length ? 'أضف مهارة أخرى' : 'اكتب مهارة واضغط Enter'}
          description='اكتب اسم المهارة واختر من القائمة، ثم اضغط Enter أو الفاصلة'
        />
        <datalist id={listId}>
          {lookups.skills.map(s => <option key={s.id ?? s.key} value={s.name} />)}
        </datalist>
        {error && <p role='alert' className='mt-1.5 text-[13px] text-danger'>{error}</p>}
      </div>

      {suggested.length > 0 && (
        <div className='mt-4'>
          <p className='text-[13px] font-medium text-ink-muted'>مهارات مقترحة</p>
          <div className='mt-2 flex flex-wrap gap-2'>
            {suggested.map(s => (
              <button
                key={s.id}
                type='button'
                aria-label={`إضافة مهارة ${s.name}`}
                onClick={() => add(s.id)}
                className='inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-dashed border-ink/25 bg-surface px-3 text-[14px] text-ink transition-colors hover:border-brand hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25'
              >
                <Plus className='size-4 text-brand' aria-hidden='true' /> <bdi>{s.name}</bdi>
              </button>
            ))}
          </div>
        </div>
      )}
    </fieldset>
  )
}
