import { Search } from 'lucide-react'
import { cardClass } from '@/components/kit'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { NativeSelect } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'

// Search (q) and governorate filters of GET /shops
export function ShopFilters({ q, governorate, governorates, onQ, onGovernorate }) {
  return (
    <div className={cn(cardClass, 'grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_220px]')} role='search'>
      <InputGroup>
        <InputGroupInput
          type='search'
          value={q}
          onChange={e => onQ(e.target.value)}
          maxLength={100}
          placeholder='ابحث باسم المتجر أو المنتج'
          aria-label='بحث في المتاجر'
        />
        <InputGroupAddon align='inline-start'><Search aria-hidden='true' /></InputGroupAddon>
      </InputGroup>
      <NativeSelect value={governorate} onChange={e => onGovernorate(e.target.value)} aria-label='تصفية حسب المحافظة'>
        <option value=''>كل المحافظات</option>
        {governorates.map(name => <option key={name} value={name}>{name}</option>)}
      </NativeSelect>
    </div>
  )
}
