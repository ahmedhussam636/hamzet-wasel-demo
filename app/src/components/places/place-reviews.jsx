import { Star } from 'lucide-react'
import { prettyDate } from '@/lib/api/normalize'

// Rating summary and the latest few reviews of a place
export function PlaceReviews({ averageRating, reviewsCount, reviews, limit = 3 }) {
  const latest = reviews.slice(0, limit)
  return (
    <div className='grid gap-2'>
      <p className='flex items-center gap-1.5 text-[14px] text-ink'>
        <Star className='size-4 shrink-0 text-clay' strokeWidth={1.75} aria-hidden='true' />
        {averageRating !== null && reviewsCount > 0
          ? <>التقييم <bdi className='font-semibold tabular-nums'>{averageRating}</bdi> من 5 (<bdi className='tabular-nums'>{reviewsCount}</bdi> تقييم)</>
          : <span className='text-ink-muted'>لا توجد تقييمات بعد</span>}
      </p>
      {latest.length > 0 && (
        <ul className='grid gap-2'>
          {latest.map(r => (
            <li key={r.id} className='rounded-lg bg-sand px-3 py-2 text-[14px] leading-[1.6] text-ink'>
              <span className='font-medium'>{r.userName}</span>
              <span className='text-ink-muted'> · <bdi className='tabular-nums'>{r.rating}</bdi> من 5{r.createdAt ? ` · ${prettyDate(r.createdAt)}` : ''}</span>
              {r.comment && <p className='mt-0.5 break-words'>{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
