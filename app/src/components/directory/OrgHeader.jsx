import { BadgeCheck, MapPin } from 'lucide-react'

// Association name with its approval mark; city/field/description when the API sent them
export function OrgHeader({ id, org, approved = true, as: Heading = 'h2' }) {
  const place = [org.city, org.field].filter(Boolean).join('، ')
  return (
    <header className='grid gap-1 border-b border-[#172B2C]/10 p-6'>
      <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
        <Heading id={id} className='text-[20px] font-semibold text-[#172B2C]'>{org.name}</Heading>
        {approved && (
          <span className='inline-flex items-center gap-1 text-[13px] text-[#174B4E]'>
            <BadgeCheck className='size-4' strokeWidth={1.75} aria-hidden='true' />
            معتمدة من الإدارة
          </span>
        )}
      </div>
      {place && (
        <p className='flex items-center gap-1.5 text-[14px] text-[#595959]'>
          <MapPin className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />
          {place}
        </p>
      )}
      {org.description && <p className='mt-1 max-w-[65ch] text-[15px] leading-[1.7] text-[#172B2C]'>{org.description}</p>}
    </header>
  )
}
