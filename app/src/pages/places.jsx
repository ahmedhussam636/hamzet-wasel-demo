import { useState } from 'react'
import { AlertTriangle, Plus } from 'lucide-react'
import { places as placesApi } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { useLookups } from '@/lib/lookups'
import { items } from '@/lib/api/normalize'
import { FACILITY_LABELS } from '@/lib/constants'
import { useStore } from '@/lib/store'
import { AsyncState } from '@/components/async-state'
import { PageHeader } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { AddPlaceForm } from '@/components/places/add-place-form'
import { ObstacleForm } from '@/components/places/obstacle-form'
import { PlaceCard } from '@/components/places/place-card'
import { PlaceFilters } from '@/components/places/place-filters'
import { PlacesMap } from '@/components/places/places-map'
import { RoadObstacles } from '@/components/places/road-obstacles'
import { isActiveObstacle, toObstacle, toPlace } from '@/components/places/utils'

// Public: GET /places, GET /places/obstacles, GET /places/facility-types.
// Signed in: PUT /places/{id}/review, POST /places/obstacles. Admin: POST /places.
export default function Places() {
  const { me } = useStore()
  const lookups = useLookups()
  const [q, setQ] = useState('')
  const [facility, setFacility] = useState('')
  const [selectedPlaceId, setSelectedPlaceId] = useState('')
  const [showObstacleForm, setShowObstacleForm] = useState(false)
  const [showAddPlaceForm, setShowAddPlaceForm] = useState(false)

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
    <section className='grid min-w-0 content-start gap-5'>
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <PageHeader
          title='الأماكن المهيأة في حرم جامعة المنصورة'
          description='خريطة تفاعلية لمرافق الإتاحة مع تاريخ آخر تحقق وتنبيهات العوائق الحالية في الطريق'
        />

        <div className='flex flex-wrap items-center gap-2'>
          <Button
            type='button'
            variant={showObstacleForm ? 'default' : 'outline'}
            onClick={() => setShowObstacleForm(v => !v)}
          >
            <AlertTriangle className='size-4' aria-hidden='true' />
            <span>الإبلاغ عن عائق</span>
          </Button>

          {me?.role === 'admin' && (
            <Button
              type='button'
              variant={showAddPlaceForm ? 'outline' : 'default'}
              onClick={() => setShowAddPlaceForm(v => !v)}
            >
              <Plus className='size-4' aria-hidden='true' />
              <span>إضافة مكان</span>
            </Button>
          )}
        </div>
      </div>

      {showObstacleForm && (
        <ObstacleForm
          places={placesState.data || []}
          signedIn={!!me}
          onReported={() => { setShowObstacleForm(false); obstaclesState.reload() }}
        />
      )}

      {me?.role === 'admin' && showAddPlaceForm && (
        <AddPlaceForm
          facilityTypes={facilityTypes}
          facilityName={facilityName}
          onCreated={() => { setShowAddPlaceForm(false); placesState.reload() }}
        />
      )}

      <PlaceFilters
        facilityTypes={facilityTypes}
        facility={facility}
        onFacility={setFacility}
        onSearch={setQ}
        facilityName={facilityName}
      />

      {/* Interactive Real OpenStreetMap (Leaflet) */}
      <PlacesMap
        places={placesState.data || []}
        obstacles={obstacles}
        facilityName={facilityName}
        selectedId={selectedPlaceId}
        onSelectPlace={setSelectedPlaceId}
      />

      <RoadObstacles
        obstacles={roadObstacles}
        error={obstaclesState.data === undefined ? obstaclesState.error : null}
        onRetry={obstaclesState.reload}
      />

      <AsyncState
        state={placesState}
        loadingLabel='جاري تحميل الأماكن'
        empty={q || facility ? 'لا توجد أماكن تطابق البحث' : 'لم تُسجل أماكن مهيأة بعد'}
      >
        {list => (
          <div className='grid gap-4'>
            {list.map(p => (
              <div
                key={p.id}
                onClick={() => setSelectedPlaceId(p.id)}
                className={selectedPlaceId === p.id ? 'rounded-2xl ring-2 ring-brand/40' : undefined}
              >
                <PlaceCard
                  place={p}
                  obstacles={obstaclesFor(p)}
                  facilityName={facilityName}
                  canReview={!!me}
                  onUpdated={replacePlace}
                />
              </div>
            ))}
          </div>
        )}
      </AsyncState>
    </section>
  )
}
