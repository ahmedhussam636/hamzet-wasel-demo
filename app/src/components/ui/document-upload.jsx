import { useState } from 'react'
import { FileDropzone } from '@/components/arc/file-dropzone/file-dropzone'

const MB = 1024 * 1024

const readAsDataUrl = file => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result)
  reader.onerror = () => reject(reader.error)
  reader.readAsDataURL(file)
})

// One verification document or image, on the uiarc FileDropzone.
// value: { name, preview, file } | null — the File is kept so the form can upload it on submit.
// The preview is a data URL (not an object URL) so it survives the wizard unmounting this step.
export function DocumentUpload({
  label,
  hint,
  accept = 'image/*',
  value,
  onChange,
  onError,
  optional = false,
  isImage = true,
  maxSizeMb = 10,
  validate,
}) {
  // Remounting the dropzone is how a rejected file is cleared from its list
  const [resetKey, setResetKey] = useState(0)

  const reject = message => {
    onError?.(message)
    setResetKey(k => k + 1)
  }

  const handleFiles = async files => {
    const file = files[0]
    if (!file) {
      onError?.('')
      onChange(null)
      return
    }
    if (file.size > maxSizeMb * MB) return reject(`حجم الملف أكبر من ${maxSizeMb} ميجابايت. اختر ملفاً أصغر`)
    let preview = null
    if (isImage && file.type.startsWith('image/')) {
      try { preview = await readAsDataUrl(file) } catch { return reject('تعذرت قراءة الملف، جرّب ملفاً آخر') }
    }
    const next = { name: file.name, preview, file }
    const problem = validate?.(next)
    if (problem) return reject(problem)
    onError?.('')
    onChange(next)
  }

  const defaultItems = value
    ? [{ id: `saved-${value.name}`, name: value.name, size: value.file?.size, file: value.file, preview: value.preview || undefined }]
    : undefined

  return (
    <FileDropzone
      key={resetKey}
      label={optional ? `${label} (اختياري)` : label}
      description='اسحب الملف إلى هنا أو اختره من جهازك'
      note={hint}
      accept={accept}
      multiple={false}
      maxFiles={1}
      maxSize={maxSizeMb * MB}
      defaultItems={defaultItems}
      onFilesChange={handleFiles}
      compactAt={1}
    />
  )
}
