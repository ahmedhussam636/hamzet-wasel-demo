import { Checkbox } from '@/components/kit'
import { StepHeading } from '../org/Field'
import { UploadField } from '../org/UploadField'
import { DOC_RULE } from '../org/utils'

const DOCS = [
  { key: 'commercialReg', id: 'c-reg', label: 'السجل التجاري' },
  { key: 'taxCard', id: 'c-tax', label: 'البطاقة الضريبية / التجارية' },
  { key: 'addressProof', id: 'c-addr', label: 'مستند إثبات العنوان', hint: 'إيصال مرافق أو عقد مقر رسمي (PDF أو صورة حتى 10 ميجابايت)' },
]

// Step 4: the three documents the admin review requires, plus the terms
export function CompanyVerificationStep({ files, errors, onFile, onFileError, agreedTerms, onAgree }) {
  return (
    <div className='grid gap-4'>
      <StepHeading title='التحقق من الشركة'>ارفع المستندات الرسمية لاعتماد الشركة والسماح بنشر الوظائف الدامجة.</StepHeading>

      {DOCS.map(d => (
        <UploadField key={d.key} id={d.id} label={d.label} hint={d.hint} rule={DOC_RULE} value={files[d.key]} onChange={v => onFile(d.key, v)} error={errors[d.key]} onError={m => onFileError(d.key, m)} />
      ))}

      <div className='grid gap-1'>
        <Checkbox id='c-terms' checked={agreedTerms} invalid={!!errors.terms} onChange={onAgree} label='أؤكد صحة المستندات المرفوعة وأوافق على شروط الاستخدام وسياسة الخصوصية' />
        {errors.terms && <p role='alert' className='text-[13px] text-[#D93E39]'>{errors.terms}</p>}
      </div>
    </div>
  )
}
