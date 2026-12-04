import { InteractiveLocationMap } from '@/components/onboarding-widgets'
import { ErrorBlock } from '@/components/async-state'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { NativeSelect } from '@/components/ui/native-select'
import { meta } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { label, pick } from '@/lib/api/normalize'
import { useLookups } from '@/lib/lookups'
import { StepHeading } from './step-heading'

// Step 3: governorate and city from the server catalogue, travel radius and map pin
export function StepLocation({ form, set, onSkip }) {
  const { governorates, govName, loading: lookupsLoading, error: lookupsError, reload: reloadLookups } = useLookups()
  const areas = useAsync(() => meta.areas(form.governorate), [form.governorate], { enabled: !!form.governorate })
  const areaList = (Array.isArray(areas.data) ? areas.data : []).map(a => ({ key: pick(a, 'key', 'id') ?? label(a), name: label(a) }))
  const optional = form.helpMode === 'online_only'

  return (
    <div className='grid gap-4'>
      <StepHeading
        title={<>تحديد الموقع الجغرافي {optional && <span className='text-[14px] font-normal text-[#595959]'>(اختياري)</span>}</>}
        aside={optional && <Button type='button' variant='ghost' size='sm' onClick={onSkip}>تخطي هذه الخطوة</Button>}
      >
        {optional
          ? 'اخترت المساعدة أونلاين فقط؛ يمكنك تحديد موقعك الآن أو تخطي هذه الخطوة وتفعيله لاحقاً من إعدادات الحساب.'
          : 'حدد المحافظة والمدينة ونطاق الحركة لتلقي الطلبات الأقرب لك.'}
      </StepHeading>

      {lookupsError && !governorates.length && <ErrorBlock error={lookupsError} onRetry={reloadLookups} title='تعذر تحميل قائمة المحافظات' />}

      <div className='grid gap-4 sm:grid-cols-2'>
        <Field className='gap-1.5'>
          <FieldLabel htmlFor='v-gov' className='text-[15px] font-medium'>المحافظة</FieldLabel>
          <NativeSelect id='v-gov' size='lg' value={form.governorate} disabled={!governorates.length} aria-busy={lookupsLoading} onChange={e => set({ governorate: e.target.value, city: '' })}>
            <option value=''>{lookupsLoading && !governorates.length ? 'جاري التحميل…' : 'اختر المحافظة'}</option>
            {governorates.map(g => <option key={g.key} value={g.key}>{g.name}</option>)}
          </NativeSelect>
        </Field>
        <Field className='gap-1.5'>
          <FieldLabel htmlFor='v-city' className='text-[15px] font-medium'>المدينة</FieldLabel>
          <NativeSelect id='v-city' size='lg' value={form.city} disabled={!form.governorate || areas.loading || !areaList.length} aria-busy={areas.loading} onChange={e => set({ city: e.target.value })}>
            <option value=''>{areas.loading ? 'جاري تحميل المدن…' : 'اختر المدينة'}</option>
            {areaList.map(a => <option key={a.key} value={a.name}>{a.name}</option>)}
          </NativeSelect>
        </Field>
      </div>
      {areas.error && <ErrorBlock error={areas.error} onRetry={areas.reload} title='تعذر تحميل مدن المحافظة' />}

      <div className='grid gap-2 rounded-xl border border-[#172B2C]/14 bg-white p-4'>
        <div className='flex items-center justify-between text-[14px]'>
          <label htmlFor='v-dist' className='font-medium text-[#172B2C]'>نطاق المسافة المتاحة للتحرك</label>
          <span className='font-semibold tabular-nums text-[#174B4E]'>{form.distanceKm} كم</span>
        </div>
        <input
          id='v-dist'
          type='range'
          min={1}
          max={30}
          value={form.distanceKm}
          aria-valuetext={`${form.distanceKm} كم`}
          onChange={e => set({ distanceKm: Number(e.target.value) })}
          className='w-full accent-[#174B4E]'
        />
      </div>

      <InteractiveLocationMap
        pin={form.pin}
        onChange={pin => set({ pin })}
        radiusKm={form.distanceKm}
        areaLabel={form.governorate && form.city ? `${govName(form.governorate)} - ${form.city}` : 'اختر المحافظة والمدينة'}
      />
    </div>
  )
}
