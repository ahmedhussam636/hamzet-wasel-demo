import { BadgeCheck, MapPin } from 'lucide-react'
import { prettyDate } from '@/lib/api/normalize'
import { Alert, Tag, cardClass } from '@/components/kit'
import { PlaceReviewForm } from './place-review-form'
import { PlaceReviews } from './place-reviews'
import { isUnavailable } from './utils'

export function PlaceCard({ place: p, obstacles, facilityName, canReview, onUpdated }) {
  const titleId = `place-${p.id}`
  return (
    <article className={`${cardClass} grid gap-4 p-5 sm:p-6`} aria-labelledby={titleId}>
      <div>
        <h2 id={titleId} className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{p.name}</h2>
        {p.address && (
          <p className='mt-1 flex items-center gap-1.5 text-[14px] text-[#595959]'>
            <MapPin className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />{p.address}
          </p>
        )}
      </div>

      {p.facilities.length > 0
        ? (
          <ul className='flex flex-wrap gap-2' aria-label='مرافق الإتاحة'>
            {p.facilities.map(f => (
              <li key={f.type}>
                <Tag tone={isUnavailable(f) ? 'warn' : 'ok'}>{facilityName(f.type)}{isUnavailable(f) ? ' (غير متاح حالياً)' : ''}</Tag>
              </li>
            ))}
          </ul>
        )
        : <p className='text-[14px] text-[#595959]'>لم تُسجل مرافق إتاحة لهذا المكان بعد</p>}

      {obstacles.map(o => (
        <Alert key={o.id} tone='warning' title={<>عائق أُبلغ عنه{o.reportedAt ? <> في <bdi className='tabular-nums'>{prettyDate(o.reportedAt)}</bdi></> : null}</>}>
          {o.description}
        </Alert>
      ))}

      <PlaceReviews averageRating={p.averageRating} reviewsCount={p.reviewsCount} reviews={p.reviews} />
      {canReview && <PlaceReviewForm placeId={p.id} onSaved={onUpdated} />}

      {(p.lastVerifiedAt || p.verificationSource) && (
        <p className='flex items-center gap-1.5 border-t border-[#172B2C]/10 pt-3 text-[13px] text-[#595959]'>
          <BadgeCheck className='size-4 shrink-0 text-[#174B4E]' strokeWidth={1.75} aria-hidden='true' />
          آخر تحقق
          {p.lastVerifiedAt && <> في <bdi className='tabular-nums'>{prettyDate(p.lastVerifiedAt)}</bdi></>}
          {p.verificationSource && <> بواسطة {p.verificationSource}</>}
        </p>
      )}
    </article>
  )
}
