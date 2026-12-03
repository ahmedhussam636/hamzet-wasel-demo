import { useId, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { field, hintClass, legendClass } from './utils'

// Skills picked from the server catalogue. value / onChange carry catalogue ids.
export function SkillsEditor({ lookups, value, onChange }) {
  const listId = useId()
  const [input, setInput] = useState('')
  const [error, setError] = useState('')

  const resolve = v => lookups.skillIds([v])[0]
  const add = raw => {
    const id = typeof raw === 'string' ? resolve(raw.trim()) : raw
    if (id === undefined) return setError('اختر مهارة من القائمة المقترحة أثناء الكتابة')
    setError('')
    if (!value.includes(id)) onChange([...value, id])
    setInput('')
  }

  const suggested = lookups.suggested_skills
    .map(s => ({ id: resolve(s.id ?? s.name) ?? resolve(s.name), name: s.name }))
    .filter(s => s.id !== undefined && !value.includes(s.id))

  return (
    <fieldset>
      <legend className={legendClass}>مهاراتك</legend>
      <p className={hintClass}>كلما أضفت مهاراتك بدقة زادت نسبة توافقك مع الوظائف.</p>

      <div className='mt-3 flex min-h-14 flex-wrap items-center gap-2 rounded-xl border border-[#172B2C]/14 bg-white p-2.5'>
        {value.length === 0 ? (
          <span className='px-1.5 text-[14px] text-[#595959]'>لم تُضف مهارات بعد</span>
        ) : value.map(id => {
          const name = lookups.skillName(id)
          return (
            <button
              key={id}
              type='button'
              aria-label={`إزالة مهارة ${name}`}
              onClick={() => onChange(value.filter(x => x !== id))}
              className='group inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#E3EFEF] ps-3.5 pe-2.5 text-[14px] font-medium text-[#174B4E] transition-colors hover:bg-[#D4E6E6] focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
            >
              <bdi>{name}</bdi>
              <X className='size-4 opacity-70 group-hover:opacity-100' aria-hidden='true' />
            </button>
          )
        })}
      </div>

      <label htmlFor='acc-skill' className='mt-5 block text-[14px] font-medium text-[#172B2C]'>أضف مهارة</label>
      <div className='mt-2 flex gap-2'>
        <input
          id='acc-skill'
          list={listId}
          placeholder='اكتب مهارة ثم اضغط «إضافة»'
          value={input}
          maxLength={80}
          aria-invalid={!!error}
          aria-describedby={error ? 'acc-skill-error' : undefined}
          onChange={e => { setInput(e.target.value); setError('') }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(input) } }}
          className={field}
        />
        <datalist id={listId}>
          {lookups.skills.map(s => <option key={s.id ?? s.key} value={s.name} />)}
        </datalist>
        <Button type='button' variant='outline' size='lg' className='shrink-0' onClick={() => add(input)} disabled={!input.trim()}>
          <Plus className='size-4' aria-hidden='true' /> إضافة
        </Button>
      </div>
      {error && <p id='acc-skill-error' role='alert' className='mt-2 text-[13px] text-[#D93E39]'>{error}</p>}

      {suggested.length > 0 && (
        <div className='mt-4'>
          <p className='text-[13px] font-medium text-[#595959]'>مهارات مقترحة</p>
          <div className='mt-2 flex flex-wrap gap-2'>
            {suggested.map(s => (
              <button
                key={s.id}
                type='button'
                aria-label={`إضافة مهارة ${s.name}`}
                onClick={() => add(s.id)}
                className='inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-dashed border-[#172B2C]/25 bg-white px-3 text-[14px] text-[#172B2C] transition-colors hover:border-[#174B4E] hover:text-[#174B4E] focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
              >
                <Plus className='size-4 text-[#174B4E]' aria-hidden='true' /> <bdi>{s.name}</bdi>
              </button>
            ))}
          </div>
        </div>
      )}
    </fieldset>
  )
}
