import { FileUploadField } from '@/components/onboarding-widgets'
import { StepHeading } from './step-heading'
import { IMAGE_ACCEPT, MAX_IMAGE_MB } from './utils'

// Step 6: both sides of the national ID (uploaded after the account is created)
export function StepIdDocs({ form, set, onError }) {
  const hint = `JPG أو PNG أو WEBP، حتى ${MAX_IMAGE_MB} ميجابايت`
  return (
    <div className='grid gap-4'>
      <StepHeading title='رفع مستندات الهوية'>ارفع صورة واضحة للبطاقة الشخصية من الوجهين. تُحفظ المستندات مشفّرة للتحقق فقط.</StepHeading>
      <div className='grid gap-4 sm:grid-cols-2'>
        <FileUploadField id='v-idf' label='البطاقة الشخصية (الوجه الأمامي)' hint={hint} accept={IMAGE_ACCEPT} maxSizeMb={MAX_IMAGE_MB} value={form.idFront} onChange={v => set({ idFront: v })} onError={onError} />
        <FileUploadField id='v-idb' label='البطاقة الشخصية (الوجه الخلفي)' hint={hint} accept={IMAGE_ACCEPT} maxSizeMb={MAX_IMAGE_MB} value={form.idBack} onChange={v => set({ idBack: v })} onError={onError} />
      </div>
    </div>
  )
}
