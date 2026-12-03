import { useAsync } from '@/lib/async'
import { meta } from '@/lib/api/endpoints'
import { items, label, pick } from '@/lib/api/normalize'
import { InteractiveLocationMap } from '@/components/onboarding-widgets'
import { cn } from '@/lib/utils'
import { field } from './utils'

const MAX_KM = 30

// Governorate, area, travel distance and map pin for field volunteering
export function VolunteerLocationFields({ lookups, value, onChange }) {
  const { gov, area, distance, pin } = value
  const govItem = lookups.governorates.find(g => g.name === gov || g.key === gov)
  const areas = useAsync(
    () => meta.areas(govItem.key),
    [govItem?.key],
    { enabled: !!govItem?.key },
  )
  const areaNames = items(areas.data).map(a => label(a) || pick(a, 'key')).filter(Boolean)
  const set = patch => onChange({ ...value, ...patch })

  return (
    <div className='enter grid gap-6'>
      <div className='grid gap-4 sm:grid-cols-2'>
        <div className='grid gap-2'>
          <label htmlFor='s-gov' className='text-[15px] font-medium text-[#172B2C]'>المحافظة</label>
          <select id='s-gov' value={govItem?.name || ''} onChange={e => set({ gov: e.target.value, area: '' })} className={field}>
            <option value=''>اختر المحافظة</option>
            {lookups.governorates.map(g => <option key={g.key} value={g.name}>{g.name}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='s-city' className='text-[15px] font-medium text-[#172B2C]'>المنطقة</label>
          <select
            id='s-city'
            value={area}
            disabled={!govItem || areas.loading}
            aria-busy={areas.loading}
            onChange={e => set({ area: e.target.value })}
            className={cn(field, 'disabled:bg-[#172B2C]/4 disabled:text-[#595959]')}
          >
            <option value=''>{!govItem ? 'اختر المحافظة أولاً' : areas.loading ? 'جاري تحميل المناطق…' : 'اختر المنطقة'}</option>
            {area && !areaNames.includes(area) && <option value={area}>{area}</option>}
            {areaNames.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
          {areas.error && (
            <button type='button' onClick={areas.reload} className='w-fit text-[13px] font-medium text-[#D93E39] underline underline-offset-4'>
              تعذر تحميل المناطق، أعد المحاولة
            </button>
          )}
        </div>
      </div>

      <div className='grid gap-1'>
        <div className='flex items-baseline justify-between gap-3'>
          <label htmlFor='s-dist' className='text-[15px] font-medium text-[#172B2C]'>أقصى مسافة يمكنك التحرك فيها</label>
          <span className='text-[15px] font-semibold tabular-nums text-[#174B4E]'>{distance} كم</span>
        </div>
        <input
          id='s-dist'
          type='range'
          min={1}
          max={MAX_KM}
          value={distance}
          onChange={e => set({ distance: Number(e.target.value) })}
          className='h-10 w-full accent-[#174B4E]'
        />
      </div>

      <InteractiveLocationMap
        pin={pin}
        onChange={p => set({ pin: p })}
        radiusKm={distance}
        areaLabel={govItem && area ? `${govItem.name} - ${area}` : 'اختر المحافظة والمنطقة'}
      />
    </div>
  )
}
