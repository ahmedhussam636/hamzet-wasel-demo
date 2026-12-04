import { DocumentUpload } from '@/components/ui/document-upload'
import { IMAGE_RULE, fileProblem } from './utils'

// DocumentUpload (uiarc FileDropzone) with the backend's type/size rules and an inline error line
export function UploadField({ label, hint, rule = IMAGE_RULE, value, onChange, error, onError, optional }) {
  return (
    <div className='grid gap-1'>
      <DocumentUpload
        label={label}
        hint={hint || rule.hint}
        accept={rule.accept}
        isImage={rule === IMAGE_RULE}
        maxSizeMb={rule.maxMb}
        value={value}
        onChange={onChange}
        onError={onError}
        validate={v => fileProblem(v, rule)}
        optional={optional}
      />
      {error && <p role='alert' className='text-[13px] text-danger'>{error}</p>}
    </div>
  )
}
