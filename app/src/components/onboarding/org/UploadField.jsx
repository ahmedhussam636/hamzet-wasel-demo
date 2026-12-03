import { FileUploadField } from '@/components/onboarding-widgets'
import { IMAGE_RULE, fileProblem } from './utils'

// FileUploadField with the backend's type/size rules and an inline error line
export function UploadField({ id, label, hint, rule = IMAGE_RULE, value, onChange, error, onError, optional }) {
  const handleChange = v => {
    const problem = fileProblem(v, rule)
    if (problem) {
      onError(problem)
      return
    }
    onError('')
    onChange(v)
  }
  return (
    <div className='grid gap-1'>
      <FileUploadField
        id={id}
        label={label}
        hint={hint || rule.hint}
        accept={rule.accept}
        isImage={rule === IMAGE_RULE}
        maxSizeMb={rule.maxMb}
        value={value}
        onChange={handleChange}
        onError={onError}
        optional={optional}
      />
      {error && <p role='alert' className='text-[13px] text-[#D93E39]'>{error}</p>}
    </div>
  )
}
