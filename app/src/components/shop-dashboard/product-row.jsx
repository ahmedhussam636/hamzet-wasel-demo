import { Edit3, Trash2 } from 'lucide-react'
import { Tag, cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatPrice } from '@/components/shops/utils'

// One of the shop's own products (productView()) with edit / delete actions
export function ProductRow({ product, onEdit, onDelete }) {
  const { name, description, price, available } = product
  return (
    <li className={cn(cardClass, 'flex flex-col justify-between gap-4 p-4')}>
      <div>
        <div className='flex items-start justify-between gap-2'>
          <h3 className='text-[16px] font-semibold text-[#172B2C]'>{name}</h3>
          <Tag tone={available ? 'ok' : 'warn'}>{available ? 'متوفر' : 'غير متوفر'}</Tag>
        </div>
        {description && <p className='mt-2 text-[14px] leading-[1.6] text-[#595959]'>{description}</p>}
        {price != null && (
          <p className='mt-3 text-[16px] font-semibold text-[#174B4E] tabular-nums'>{formatPrice(price)}</p>
        )}
      </div>
      <div className='flex gap-2 border-t border-[#172B2C]/10 pt-3'>
        <Button type='button' size='sm' variant='outline' aria-label={`تعديل ${name}`} onClick={() => onEdit(product)}>
          <Edit3 className='size-4' aria-hidden='true' />
          تعديل
        </Button>
        <Button type='button' size='sm' variant='ghost' aria-label={`حذف ${name}`} className='text-[#D93E39] hover:bg-[#D93E39]/10' onClick={() => onDelete(product)}>
          <Trash2 className='size-4' aria-hidden='true' />
          حذف
        </Button>
      </div>
    </li>
  )
}
