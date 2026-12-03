import { useLookups } from '@/lib/lookups'
import { meta } from '@/lib/api/endpoints'
import { CatalogSelect } from '../org/CatalogSelect'
import { Field, StepHeading } from '../org/Field'
import { useCatalog } from '../org/hooks'
import { bigField, errProps } from '../org/utils'

// Step 2: business field, headquarters city, team size and a short description
export function CompanyProfileStep({ values, errors, onChange }) {
  const fields = useCatalog(meta.businessFields)
  const ranges = useCatalog(meta.employeeRanges)
  const lookups = useLookups()
  const cities = { list: lookups.cities, loading: lookups.loading, error: lookups.error, reload: lookups.reload }

  return (
    <div className='grid gap-4'>
      <StepHeading title='تهيئة ملف الشركة'>عرّف الباحثين عن عمل بمجال شركتك ومقرها وحجم فريقها.</StepHeading>

      <div className='grid gap-4 sm:grid-cols-3'>
        <CatalogSelect id='c-field' label='مجال العمل' placeholder='اختر مجال العمل' value={values.field} onChange={v => onChange('field', v)} catalog={fields} error={errors.field} />
        <CatalogSelect id='c-hq' label='المقر الرئيسي' placeholder='اختر المقر الرئيسي' value={values.hqCity} onChange={v => onChange('hqCity', v)} catalog={cities} valueKey='name' error={errors.hqCity} />
        <CatalogSelect id='c-emp' label='عدد الموظفين' placeholder='اختر عدد الموظفين' value={values.empCount} onChange={v => onChange('empCount', v)} catalog={ranges} error={errors.empCount} />
      </div>

      <Field id='c-about' label='نبذة عن الشركة' error={errors.about} className='grid gap-1.5'>
        <textarea id='c-about' rows={4} maxLength={2000} value={values.about} onChange={e => onChange('about', e.target.value)} placeholder='شركة متخصصة في تطوير البرمجيات وتوفير بيئة عمل دامجة ومرنة...' className={bigField} {...errProps('c-about', errors.about)} />
      </Field>
    </div>
  )
}
