import { Search } from 'lucide-react'
import { cardClass, fieldClass } from '@/components/kit'
import { cn } from '@/lib/utils'

// Search (q) and governorate filters of GET /shops
export function ShopFilters({ q, governorate, governorates, onQ, onGovernorate }) {
  return (
    <div className={cn(cardClass, 'grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_220px]')} role='search'>
      <div className='relative'>
        <Search className='pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-[#595959]' aria-hidden='true' />
        <input
          type='search'
          value={q}
          onChange={e => onQ(e.target.value)}
          maxLength={100}
          placeholder='ابحث باسم المتجر أو المنتج'
          aria-label='بحث في المتاجر'
          className={cn(fieldClass, 'ps-9')}
        />
      </div>
      <select value={governorate} onChange={e => onGovernorate(e.target.value)} aria-label='تصفية حسب المحافظة' className={fieldClass}>
        <option value=''>كل المحافظات</option>
        {governorates.map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </div>
  )
}
