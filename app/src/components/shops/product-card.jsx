import { Tag, cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'
import { formatPrice } from './utils'

// Read-only product tile on the public shop page (productView())
export function ProductCard({ product }) {
  const { name, description, price, available } = product
  return (
    <li className={cn(cardClass, 'flex flex-col justify-between gap-3 p-4')}>
      <div>
        <div className='flex items-start justify-between gap-2'>
          <h4 className='text-[16px] font-semibold text-ink'>{name}</h4>
          <Tag tone={available ? 'ok' : 'warn'}>{available ? 'متوفر' : 'غير متوفر'}</Tag>
        </div>
        {description && <p className='mt-2 text-[14px] leading-[1.6] text-ink-muted'>{description}</p>}
      </div>
      {price != null && (
        <p className='border-t border-ink/10 pt-3 text-[16px] font-semibold text-brand tabular-nums'>
          {formatPrice(price)}
        </p>
      )}
    </li>
  )
}
