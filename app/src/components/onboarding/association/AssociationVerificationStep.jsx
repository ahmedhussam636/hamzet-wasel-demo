import { Alert, Checkbox } from '@/components/kit'
import { StepHeading } from '../org/Field'
import { UploadField } from '../org/UploadField'
import { DOC_RULE, IMAGE_RULE } from '../org/utils'

// Step 3: logo and registration (إشهار) document for the admin review, plus the terms
export function AssociationVerificationStep({ files, errors, onFile, onFileError, agreedTerms, onAgree }) {
  return (
    <div className='grid gap-4'>
      <StepHeading title='التحقق واعتماد الجمعية'>ارفع مستند الإشهار الرسمي لاعتماد الجمعية والظهور في الدليل.</StepHeading>

      <UploadField id='a-logo' label='شعار الجمعية' rule={IMAGE_RULE} value={files.logo} onChange={v => onFile('logo', v)} error={errors.logo} onError={m => onFileError('logo', m)} />
      <UploadField id='a-lic' label='مستند إشهار / ترخيص الجمعية' rule={DOC_RULE} value={files.license} onChange={v => onFile('license', v)} error={errors.license} onError={m => onFileError('license', m)} />

      <Alert tone='info'>تبدأ الجمعية بحالة «قيد المراجعة» ولا تظهر في الدليل العام قبل اعتماد الإدارة.</Alert>

      <div className='grid gap-1'>
        <Checkbox id='a-terms' checked={agreedTerms} invalid={!!errors.terms} onChange={onAgree} label='أؤكد صحة البيانات والمستندات وأوافق على شروط الاستخدام وسياسة الخصوصية' />
        {errors.terms && <p role='alert' className='text-[13px] text-[#D93E39]'>{errors.terms}</p>}
      </div>
    </div>
  )
}
