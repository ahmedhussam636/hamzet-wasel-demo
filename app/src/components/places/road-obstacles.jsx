import { prettyDate } from '@/lib/api/normalize'
import { Alert, cardClass } from '@/components/kit'
import { ErrorBlock } from '@/components/async-state'

// Obstacles on public roads (not tied to a registered place), from GET /places/obstacles
export function RoadObstacles({ obstacles, error, onRetry }) {
  if (error) return <ErrorBlock error={error} onRetry={onRetry} title='تعذر تحميل تنبيهات العوائق' />
  if (!obstacles.length) return null
  return (
    <section className={`${cardClass} grid gap-3 p-5 sm:p-6`} aria-labelledby='road-obstacles-title'>
      <h2 id='road-obstacles-title' className='text-[17px] font-semibold text-[#172B2C]'>عوائق في الطرق العامة</h2>
      {obstacles.map(o => (
        <Alert key={o.id} tone='warning' title={o.reportedAt ? <>أُبلغ عنه في <bdi className='tabular-nums'>{prettyDate(o.reportedAt)}</bdi></> : 'عائق'}>
          {o.description}
        </Alert>
      ))}
    </section>
  )
}
