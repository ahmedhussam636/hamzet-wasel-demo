import { Star } from 'lucide-react'
import { prettyDate } from '@/lib/api/normalize'

// Rating summary and the latest few reviews of a place
export function PlaceReviews({ averageRating, reviewsCount, reviews, limit = 3 }) {
  const latest = reviews.slice(0, limit)
  return (
    <div className='grid gap-2'>
      <p className='flex items-center gap-1.5 text-[14px] text-[#172B2C]'>
        <Star className='size-4 shrink-0 text-[#C8401A]' strokeWidth={1.75} aria-hidden='true' />
        {averageRating !== null && reviewsCount > 0
          ? <>التقييم <bdi className='font-semibold tabular-nums'>{averageRating}</bdi> من 5 (<bdi className='tabular-nums'>{reviewsCount}</bdi> تقييم)</>
          : <span className='text-[#595959]'>لا توجد تقييمات بعد</span>}
      </p>
      {latest.length > 0 && (
        <ul className='grid gap-2'>
          {latest.map(r => (
            <li key={r.id} className='rounded-lg bg-[#FAF6F2] px-3 py-2 text-[14px] leading-[1.6] text-[#172B2C]'>
              <span className='font-medium'>{r.userName}</span>
              <span className='text-[#595959]'> · <bdi className='tabular-nums'>{r.rating}</bdi> من 5{r.createdAt ? ` · ${prettyDate(r.createdAt)}` : ''}</span>
              {r.comment && <p className='mt-0.5 break-words'>{r.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
