import { useRef, useState } from 'react'
import { Camera } from 'lucide-react'
import { UserAvatar } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { profile as profileApi } from '@/lib/api/endpoints'
import { errorMessage, safeUrl } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { useStore } from '@/lib/store'
import { IMAGE_ACCEPT, imageError } from '../utils'

// The account photo; uploads straight to PUT /me/profile/avatar
export function AvatarPicker({ onError }) {
  const { me, patchMe } = useStore()
  const { toast } = useToast()
  const fileRef = useRef(null)
  const [busy, setBusy] = useState(false)

  const onPick = async e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || busy) return
    const invalid = imageError(file)
    if (invalid) return onError(invalid)
    setBusy(true); onError('')
    try {
      const res = await profileApi.uploadAvatar(file)
      const url = safeUrl(pick(res, 'avatarUrl', 'avatar_url', 'url'))
      if (url) patchMe({ avatar: url })
      toast('تم تحديث الصورة')
    } catch (err) {
      onError(errorMessage(err))
    } finally { setBusy(false) }
  }

  return (
    <div className='flex flex-wrap items-center gap-5'>
      <UserAvatar user={me} size={80} />
      <div className='grid gap-1'>
        <Button type='button' variant='outline' size='lg' loading={busy} onClick={() => fileRef.current?.click()}>
          {!busy && <Camera className='size-4' aria-hidden='true' />}
          {me.avatar ? 'تغيير الصورة' : 'إضافة صورة'}
        </Button>
        <p className='text-[13px] text-[#595959]'>JPG أو PNG أو WEBP، حتى 5 ميجابايت</p>
        <Input nativeInput ref={fileRef} type='file' accept={IMAGE_ACCEPT} onChange={onPick} className='sr-only' aria-label='اختيار صورة الحساب' tabIndex={-1} />
      </div>
    </div>
  )
}
