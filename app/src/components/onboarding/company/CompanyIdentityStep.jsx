import { StepHeading } from '../org/Field'
import { UploadField } from '../org/UploadField'
import { IMAGE_RULE } from '../org/utils'

// Step 3: logo (required by the review) and an optional cover image
export function CompanyIdentityStep({ files, errors, onFile, onFileError }) {
  return (
    <div className='grid gap-5'>
      <StepHeading title='شعار الشركة وصورة الغلاف'>ارفع شعار الشركة وصورة الغلاف ليتعرف عليها الباحثون عن عمل.</StepHeading>
      <UploadField id='c-logo' label='الصورة الشخصية / شعار الشركة' rule={IMAGE_RULE} value={files.logo} onChange={v => onFile('logo', v)} error={errors.logo} onError={m => onFileError('logo', m)} />
      <UploadField id='c-cover' label='صورة الغلاف' hint='صورة عريضة لواجهة صفحة الشركة (PNG أو JPG حتى 5 ميجابايت)' rule={IMAGE_RULE} value={files.cover} onChange={v => onFile('cover', v)} error={errors.cover} onError={m => onFileError('cover', m)} optional />
    </div>
  )
}
