import { ExternalLink, MapPin, MessageCircle, Phone, Store, UserPlus } from 'lucide-react'
import { cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ProductCard } from './product-card'

// Public shop page (shopView() of GET /shops/{id})
export function ShopDetail({ shop, followed, followBusy, onToggleFollow, chatBusy, onContact }) {
  const { name, field, description, location, logoUrl, website, contact, products, ownerUserId } = shop
  return (
    <div className='grid gap-6'>
      <section className={cn(cardClass, 'grid gap-4 p-5 sm:p-6')}>
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div className='flex items-center gap-4'>
            {logoUrl ? (
              <img src={logoUrl} alt={`شعار ${name}`} className='size-16 rounded-2xl border border-[#172B2C]/12 object-cover' />
            ) : (
              <span className='flex size-16 items-center justify-center rounded-2xl bg-[#E3EFEF] text-[#174B4E]'>
                <Store className='size-7' aria-hidden='true' />
              </span>
            )}
            <div>
              <h2 className='text-[22px] font-semibold text-[#172B2C]'>{name}</h2>
              {field && <p className='mt-0.5 text-[14px] text-[#174B4E]'>{field}</p>}
              {location && (
                <p className='mt-1 flex items-center gap-1.5 text-[14px] text-[#595959]'>
                  <MapPin className='size-4' aria-hidden='true' />
                  {location}
                </p>
              )}
            </div>
          </div>
          <div className='flex flex-wrap gap-2'>
            <Button type='button' variant={followed ? 'outline' : 'secondary'} aria-pressed={followed} disabled={followBusy} onClick={onToggleFollow}>
              <UserPlus className='size-4' aria-hidden='true' />
              {followed ? 'تتابع المتجر' : 'متابعة المتجر'}
            </Button>
            {ownerUserId && (
              <Button type='button' disabled={chatBusy} onClick={() => onContact(ownerUserId)}>
                <MessageCircle className='size-4' aria-hidden='true' />
                مراسلة المتجر
              </Button>
            )}
          </div>
        </div>
        {description && <p className='text-[15px] leading-[1.7] text-[#595959]'>{description}</p>}
        {(contact || website) && (
          <div className='flex flex-wrap gap-x-5 gap-y-2 border-t border-[#172B2C]/10 pt-3 text-[14px] text-[#172B2C]'>
            {contact && (
              <p className='inline-flex items-center gap-1.5'>
                <Phone className='size-4 text-[#174B4E]' aria-hidden='true' />
                {contact}
              </p>
            )}
            {website && (
              <a href={website} target='_blank' rel='noopener noreferrer' className='inline-flex items-center gap-1.5 font-medium text-[#174B4E] underline-offset-4 hover:underline'>
                <ExternalLink className='size-4' aria-hidden='true' />
                الموقع الإلكتروني
                <span className='sr-only'>(يفتح في نافذة جديدة)</span>
              </a>
            )}
          </div>
        )}
      </section>

      <section className='grid gap-4'>
        <h3 className='text-[18px] font-semibold text-[#172B2C]'>المنتجات ({products.length})</h3>
        {products.length === 0 ? (
          <div className={cn(cardClass, 'p-6 text-center text-[15px] text-[#595959]')}>
            لم يُضف هذا المتجر منتجات بعد.
          </div>
        ) : (
          <ul className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {products.map((p, i) => <ProductCard key={p.id || i} product={p} />)}
          </ul>
        )}
      </section>
    </div>
  )
}
