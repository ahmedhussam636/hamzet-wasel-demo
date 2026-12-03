import { useState } from 'react'
import { places as placesApi } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { useLookups } from '@/lib/lookups'
import { items } from '@/lib/api/normalize'
import { FACILITY_LABELS } from '@/lib/constants'
import { useStore } from '@/lib/store'
import { AsyncState } from '@/components/async-state'
import { PageHeader } from '@/components/kit'
import { AddPlaceForm } from '@/components/places/add-place-form'
import { ObstacleForm } from '@/components/places/obstacle-form'
import { PlaceCard } from '@/components/places/place-card'
import { PlaceFilters } from '@/components/places/place-filters'
import { RoadObstacles } from '@/components/places/road-obstacles'
import { isActiveObstacle, toObstacle, toPlace } from '@/components/places/utils'

// Public: GET /places, GET /places/obstacles, GET /places/facility-types.
// Signed in: PUT /places/{id}/review, POST /places/obstacles. Admin: POST /places.
export default function Places() {
  const { me } = useStore()
  const lookups = useLookups()
  const [q, setQ] = useState('')
  const [facility, setFacility] = useState('')

  const placesState = useAsync(async () => items(await placesApi.list({ q, facility })).map(toPlace).filter(p => p.id), [q, facility])
  const obstaclesState = useAsync(async () => items(await placesApi.obstacles()).map(toObstacle).filter(isActiveObstacle), [])
  const typesState = useAsync(async () => items(await placesApi.facilityTypes()).map(String), [])

  const facilityTypes = typesState.data?.length ? typesState.data : (lookups?.facility_types || []).map(f => f.key)
  const facilityName = k => lookups?.facilityName?.(k) || FACILITY_LABELS[k] || k
  const obstacles = obstaclesState.data || []
  const obstaclesFor = place => {
    const own = place.obstacles.filter(isActiveObstacle)
    return own.length ? own : obstacles.filter(o => String(o.placeId) === place.id)
  }
  const roadObstacles = obstacles.filter(o => !o.placeId)
  const replacePlace = data => {
    if (!data) return placesState.reload()
    const updated = toPlace(data)
    placesState.setData(list => (list || []).map(p => (p.id === updated.id ? updated : p)))
  }

  return (
    <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]'>
      <section className='grid min-w-0 content-start gap-6'>
        <PageHeader
          title='الأماكن المهيأة في حرم جامعة المنصورة'
          description='مرافق الإتاحة في كل مكان مع تاريخ آخر تحقق منها، وتنبيهات العوائق الحالية في الطريق'
        />
        <PlaceFilters facilityTypes={facilityTypes} facility={facility} onFacility={setFacility} onSearch={setQ} facilityName={facilityName} />
        <RoadObstacles obstacles={roadObstacles} error={obstaclesState.data === undefined ? obstaclesState.error : null} onRetry={obstaclesState.reload} />
        <AsyncState
          state={placesState}
          loadingLabel='جاري تحميل الأماكن'
          empty={q || facility ? 'لا توجد أماكن تطابق البحث' : 'لم تُسجل أماكن مهيأة بعد'}
        >
          {list => (
            <div className='grid gap-4'>
              {list.map(p => (
                <PlaceCard key={p.id} place={p} obstacles={obstaclesFor(p)} facilityName={facilityName} canReview={!!me} onUpdated={replacePlace} />
              ))}
            </div>
          )}
        </AsyncState>
      </section>

      <div className='grid gap-6 lg:sticky lg:top-22'>
        <ObstacleForm places={placesState.data || []} signedIn={!!me} onReported={obstaclesState.reload} />
        {me?.role === 'admin' && <AddPlaceForm facilityTypes={facilityTypes} facilityName={facilityName} onCreated={placesState.reload} />}
      </div>
    </div>
  )
}
