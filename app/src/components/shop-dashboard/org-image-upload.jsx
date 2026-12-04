import { Upload } from 'lucide-react'
import { useToast } from '@/components/toast'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { ORG_IMAGE_TYPES, orgImageError } from './utils'

// File picker for the logo / cover; validates type and size before onUpload(file). loading shows a Spinner while uploading
export function OrgImageUpload({ label, imageUrl, imageAlt, disabled, loading = false, onUpload }) {
  const { toast } = useToast()

  const choose = e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const err = orgImageError(file)
    if (err) return toast(err, 'error', { id: 'org-image-upload' })
    onUpload(file)
  }

  return (
    <div className='flex items-center gap-3'>
      {imageUrl && <img src={imageUrl} alt={imageAlt} className='size-12 rounded-xl border border-ink/12 object-cover' />}
      <label className='inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-ink/18 px-3.5 text-[14px] font-medium hover:bg-sand focus-within:ring-2 focus-within:ring-brand/40 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60'>
        {loading ? <Spinner className='size-4 text-brand' aria-hidden='true' /> : <Upload className='size-4' aria-hidden='true' />}
        {label}
        <Input nativeInput type='file' accept={ORG_IMAGE_TYPES.join(',')} className='sr-only' disabled={disabled} aria-busy={loading || undefined} onChange={choose} />
      </label>
    </div>
  )
}
