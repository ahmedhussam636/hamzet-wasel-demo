import { Search } from 'lucide-react'
import { fieldClass } from '@/components/kit'
import { DIRECTORY_ITEM_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'

// Search text + item type; both are sent to GET /directory/items
export function DirectoryFilters({ query, onQuery, type, onType }) {
  return (
    <div className='flex flex-wrap gap-3'>
      <div className='relative w-full max-w-md'>
        <label htmlFor='dir-search' className='sr-only'>بحث في الخدمات والبرامج</label>
        <Search className='pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-[#595959]' aria-hidden='true' />
        <input id='dir-search' type='search' placeholder='ابحث عن خدمة أو برنامج' value={query} maxLength={100} onChange={e => onQuery(e.target.value)} className={cn(fieldClass, 'min-h-11 ps-10')} />
      </div>
      <div>
        <label htmlFor='dir-type' className='sr-only'>نوع الإضافة</label>
        <select id='dir-type' value={type} onChange={e => onType(e.target.value)} className={cn(fieldClass, 'min-h-11 w-auto')}>
          <option value=''>كل الأنواع</option>
          {Object.entries(DIRECTORY_ITEM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>
    </div>
  )
}
