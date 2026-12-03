import { MapPin } from 'lucide-react'
import { prettyDateTime } from '@/lib/api/normalize'
import { Tag } from '@/components/kit'
import { DELIVERY_STATUS, mapUrl } from './utils'

export function AlertRow({ alert }) {
  const hasPos = Number.isFinite(Number(alert.latitude)) && Number.isFinite(Number(alert.longitude))
  return (
    <li className='grid gap-3 rounded-xl border border-[#172B2C]/10 bg-[#FAF6F2] p-4'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div className='min-w-0'>
          <p className='font-medium text-[#172B2C]'>{alert.message || 'نداء طوارئ'}</p>
          <p className='mt-1 text-[13px] text-[#595959]'>{prettyDateTime(alert.createdAt)}</p>
        </div>
        {hasPos && (
          <a
            href={mapUrl(alert.latitude, alert.longitude)}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex min-h-10 items-center gap-1.5 rounded-lg text-[14px] font-medium text-[#174B4E] underline underline-offset-4 hover:text-[#237272] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
          >
            <MapPin className='size-4' aria-hidden='true' />
            الموقع على الخريطة
            <span className='sr-only'> (يفتح في نافذة جديدة)</span>
          </a>
        )}
      </div>
      {alert.deliveries.length > 0
        ? (
          <ul className='flex flex-wrap gap-2' aria-label='حالة الإرسال لكل جهة اتصال'>
            {alert.deliveries.map((d, i) => {
              const s = DELIVERY_STATUS[d.status.toLowerCase()] || { label: d.status || 'تم الإرسال', tone: 'plain' }
              return <li key={`${d.name}-${i}`}><Tag tone={s.tone}>{d.name ? `${d.name}: ` : ''}{s.label}</Tag></li>
            })}
          </ul>
        )
        : <Tag tone='warn'>لم يُرسل لأي جهة اتصال</Tag>}
    </li>
  )
}
