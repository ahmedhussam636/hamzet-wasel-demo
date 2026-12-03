import { useLookups } from '@/lib/lookups'
import { CatalogSelect } from '../org/CatalogSelect'
import { Field, StepHeading } from '../org/Field'
import { bigField, errProps } from '../org/utils'
import { ASSOC_FIELDS } from './constants'

const FIELDS_CATALOG = { list: ASSOC_FIELDS, loading: false, error: null, reload: () => {} }

// Step 2: field of work, city and a short description
export function AssociationProfileStep({ values, errors, onChange }) {
  const lookups = useLookups()
  const cities = { list: lookups.cities, loading: lookups.loading, error: lookups.error, reload: lookups.reload }

  return (
    <div className='grid gap-4'>
      <StepHeading title='تهيئة ملف الجمعية'>عرّف المستفيدين بمجال خدمات الجمعية ونطاق عملها.</StepHeading>

      <div className='grid gap-4 sm:grid-cols-2'>
        <CatalogSelect id='a-field' label='مجال العمل' placeholder='اختر مجال عمل الجمعية' value={values.field} onChange={v => onChange('field', v)} catalog={FIELDS_CATALOG} error={errors.field} />
        <CatalogSelect id='a-city' label='المقر الرئيسي' placeholder='اختر المدينة' value={values.city} onChange={v => onChange('city', v)} catalog={cities} valueKey='name' error={errors.city} />
      </div>

      <Field id='a-about' label='نبذة عن الجمعية' error={errors.about} className='grid gap-1.5'>
        <textarea id='a-about' rows={4} maxLength={2000} value={values.about} onChange={e => onChange('about', e.target.value)} placeholder='نقدم برامج تدريبية واستشارات وخدمات دعم مجتمعي لأصحاب الإعاقة...' className={bigField} {...errProps('a-about', errors.about)} />
      </Field>
    </div>
  )
}
