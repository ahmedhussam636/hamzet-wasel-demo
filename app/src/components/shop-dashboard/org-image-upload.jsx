import { Upload } from 'lucide-react'
import { useToast } from '@/components/toast'
import { ORG_IMAGE_TYPES, orgImageError } from './utils'

// File picker for the logo / cover; validates type and size before onUpload(file)
export function OrgImageUpload({ label, imageUrl, imageAlt, disabled, onUpload }) {
  const { toast } = useToast()

  const choose = e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const err = orgImageError(file)
    if (err) return toast(err, 'error')
    onUpload(file)
  }

  return (
    <div className='flex items-center gap-3'>
      {imageUrl && <img src={imageUrl} alt={imageAlt} className='size-12 rounded-xl border border-[#172B2C]/12 object-cover' />}
      <label className='inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#172B2C]/18 px-3.5 text-[14px] font-medium hover:bg-[#FAF6F2] focus-within:ring-2 focus-within:ring-[#174B4E]/40 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60'>
        <Upload className='size-4' aria-hidden='true' />
        {label}
        <input type='file' accept={ORG_IMAGE_TYPES.join(',')} className='sr-only' disabled={disabled} onChange={choose} />
      </label>
    </div>
  )
}
