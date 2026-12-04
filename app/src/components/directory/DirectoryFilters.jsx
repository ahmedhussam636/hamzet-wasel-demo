import { Search } from 'lucide-react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { NativeSelect } from '@/components/ui/native-select'
import { DIRECTORY_ITEM_TYPES } from '@/lib/constants'

// Search text + item type; both are sent to GET /directory/items
export function DirectoryFilters({ query, onQuery, type, onType }) {
  return (
    <div className='flex flex-wrap gap-3'>
      <div className='w-full max-w-md'>
        <label htmlFor='dir-search' className='sr-only'>بحث في الخدمات والبرامج</label>
        <InputGroup>
          <InputGroupInput id='dir-search' type='search' placeholder='ابحث عن خدمة أو برنامج' value={query} maxLength={100} onChange={e => onQuery(e.target.value)} />
          <InputGroupAddon align='inline-start'>
            <Search className='size-4' aria-hidden='true' />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div>
        <label htmlFor='dir-type' className='sr-only'>نوع الإضافة</label>
        <NativeSelect id='dir-type' value={type} onChange={e => onType(e.target.value)} wrapperClassName='w-auto'>
          <option value=''>كل الأنواع</option>
          {Object.entries(DIRECTORY_ITEM_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </NativeSelect>
      </div>
    </div>
  )
}
