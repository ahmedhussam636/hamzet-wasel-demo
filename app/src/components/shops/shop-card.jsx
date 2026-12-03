import { Package, Store } from 'lucide-react'
import { cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

// One shopView() in the grid
export function ShopCard({ shop, onOpen }) {
  const { name, description, location, productsCount } = shop
  return (
    <li className={cn(cardClass, 'flex flex-col justify-between gap-4 p-5')}>
      <div className='grid gap-2'>
        <div className='flex items-center gap-3'>
          <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E3EFEF] text-[#174B4E]'>
            <Store className='size-5' aria-hidden='true' />
          </span>
          <div className='min-w-0'>
            <h2 className='truncate text-[17px] font-semibold text-[#172B2C]'>{name}</h2>
            {location && <p className='truncate text-[13px] text-[#595959]'>{location}</p>}
          </div>
        </div>
        {description && <p className='line-clamp-2 text-[14px] leading-[1.6] text-[#595959]'>{description}</p>}
      </div>
      <div className='flex items-center justify-between gap-2 border-t border-[#172B2C]/10 pt-3'>
        {productsCount != null ? (
          <span className='inline-flex items-center gap-1.5 text-[13px] text-[#595959]'>
            <Package className='size-4' aria-hidden='true' />
            {productsCount} منتج
          </span>
        ) : <span />}
        <Button type='button' size='sm' aria-label={`عرض متجر ${name}`} onClick={() => onOpen(shop.id)}>
          عرض المتجر
        </Button>
      </div>
    </li>
  )
}
