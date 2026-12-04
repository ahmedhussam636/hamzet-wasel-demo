import { useRef, useState } from 'react'
import { ImageUp } from 'lucide-react'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { organization as organizationApi } from '@/lib/api/endpoints'
import { errorMessage, safeUrl } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { IMAGE_ACCEPT, imageError } from '../utils'

const KINDS = {
  logo: { label: 'الشعار', upload: organizationApi.uploadLogo, key: 'logoUrl', box: 'size-20 rounded-xl' },
  cover: { label: 'صورة الغلاف', upload: organizationApi.uploadCover, key: 'coverUrl', box: 'h-20 w-40 rounded-xl' },
}

function MediaPicker({ kind, url, onUploaded, onError }) {
  const { toast } = useToast()
  const ref = useRef(null)
  const [busy, setBusy] = useState(false)
  const k = KINDS[kind]
  const src = safeUrl(url)

  const onPick = async e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || busy) return
    const invalid = imageError(file)
    if (invalid) return onError(invalid)
    setBusy(true); onError('')
    try {
      const res = await k.upload(file)
      onUploaded({ [k.key]: pick(res, k.key) ?? null })
      toast(`تم تحديث ${k.label}`)
    } catch (err) { onError(errorMessage(err)) } finally { setBusy(false) }
  }

  return (
    <div className='flex items-center gap-4'>
      {src
        ? <img src={src} alt={k.label} className={cn('shrink-0 border border-[#172B2C]/12 object-cover', k.box)} />
        : <span aria-hidden='true' className={cn('flex shrink-0 items-center justify-center bg-[#E3EFEF] text-[#174B4E]', k.box)}><ImageUp className='size-6' /></span>}
      <div className='grid gap-1'>
        <Button type='button' variant='outline' loading={busy} onClick={() => ref.current?.click()}>
          {src ? `تغيير ${k.label}` : `إضافة ${k.label}`}
        </Button>
        <Input nativeInput ref={ref} type='file' accept={IMAGE_ACCEPT} onChange={onPick} className='sr-only' aria-label={`اختيار ${k.label}`} tabIndex={-1} />
      </div>
    </div>
  )
}

// Logo and cover of the organization; each uploads on pick
export function OrganizationMedia({ org, onUploaded, onError }) {
  return (
    <div className='grid gap-5 sm:grid-cols-2'>
      <MediaPicker kind='logo' url={pick(org, 'logoUrl')} onUploaded={onUploaded} onError={onError} />
      <MediaPicker kind='cover' url={pick(org, 'coverUrl')} onUploaded={onUploaded} onError={onError} />
      <p className='text-[13px] text-[#595959] sm:col-span-2'>JPG أو PNG أو WEBP، حتى 5 ميجابايت لكل صورة</p>
    </div>
  )
}
