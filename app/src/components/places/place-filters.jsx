import { useState } from 'react'
import { Search } from 'lucide-react'
import { Chip, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LIMITS } from './utils'

// Text search (submitted, not per keystroke) and a single facility filter
export function PlaceFilters({ facilityTypes, facility, onFacility, onSearch, facilityName }) {
  const [text, setText] = useState('')
  return (
    <div className='grid gap-3'>
      <form role='search' className='flex gap-2' onSubmit={e => { e.preventDefault(); onSearch(text.trim()) }}>
        <input
          type='search'
          value={text}
          maxLength={LIMITS.search}
          onChange={e => { setText(e.target.value); if (!e.target.value) onSearch('') }}
          placeholder='ابحث باسم المكان أو عنوانه'
          aria-label='ابحث عن مكان'
          className={cn(fieldClass, 'min-w-0 flex-1')}
        />
        <Button type='submit' variant='outline' size='lg'>
          <Search className='size-4' aria-hidden='true' />
          بحث
        </Button>
      </form>
      {facilityTypes.length > 0 && (
        <div className='flex flex-wrap gap-2' role='group' aria-label='تصفية حسب المرفق'>
          <Chip pressed={!facility} onClick={() => onFacility('')}>كل الأماكن</Chip>
          {facilityTypes.map(k => (
            <Chip key={k} pressed={facility === k} onClick={() => onFacility(facility === k ? '' : k)}>{facilityName(k)}</Chip>
          ))}
        </div>
      )}
    </div>
  )
}
