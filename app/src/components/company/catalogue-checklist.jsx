import { Checkbox, panelClass } from '@/components/kit'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import { labelClass } from './utils'

// Multi-select over a server catalogue list ({ id, name }); value is the list of selected ids
export function CatalogueChecklist({ idPrefix, legend, options, value, onChange, loading, className }) {
  const toggle = id => onChange(value.includes(id) ? value.filter(x => x !== id) : [...value, id])
  return (
    <fieldset className='grid gap-3'>
      <legend className={cn(labelClass, 'mb-3')}>{legend}</legend>
      <div className={cn(panelClass, 'grid gap-2 p-4 sm:grid-cols-2', className)}>
        {options.length === 0 && (
          <p className='flex items-center gap-2 text-[14px] text-[#595959]' role='status'>
            {loading && <Spinner className='size-4 text-[#174B4E]' aria-hidden='true' />}
            {loading ? 'جارٍ تحميل القائمة…' : 'تعذر تحميل القائمة، أعد تحميل الصفحة'}
          </p>
        )}
        {options.filter(o => o.id !== undefined && o.id !== null).map(o => (
          <Checkbox
            key={o.id}
            id={`${idPrefix}-${o.id}`}
            checked={value.includes(o.id)}
            onChange={() => toggle(o.id)}
            label={o.name}
          />
        ))}
      </div>
    </fieldset>
  )
}
