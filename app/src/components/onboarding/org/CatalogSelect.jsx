import { RefreshCw } from 'lucide-react'
import { NativeSelect } from '@/components/ui/native-select'
import { Field } from './Field'

// A select fed by a server catalogue ({ list, loading, error, reload }); keeps the old value if it is not listed
export function CatalogSelect({ id, label, placeholder, value, onChange, catalog, error, valueKey = 'key' }) {
  const { list, loading, error: loadError, reload } = catalog
  const listed = list.some(o => o[valueKey] === value)
  return (
    <Field id={id} label={label} error={error} className='grid gap-1.5'>
      <NativeSelect
        id={id}
        value={value}
        onChange={e => onChange(e.target.value)}
        disabled={loading && !list.length}
        aria-busy={loading || undefined}
        size='lg'
      >
        <option value=''>{loading && !list.length ? 'جاري التحميل…' : placeholder}</option>
        {value && !listed && <option value={value}>{value}</option>}
        {list.map(o => <option key={o.key} value={o[valueKey]}>{o.name}</option>)}
      </NativeSelect>
      {loadError && !list.length && (
        <button type='button' onClick={reload} className='inline-flex items-center gap-1 justify-self-start text-[13px] font-medium text-[#D93E39] underline underline-offset-4'>
          <RefreshCw className='size-3.5' aria-hidden='true' />
          تعذر تحميل القائمة، أعد المحاولة
        </button>
      )}
    </Field>
  )
}
