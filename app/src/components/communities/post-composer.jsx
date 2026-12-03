import { useState } from 'react'
import { Image, Video } from 'lucide-react'
import { social as socialApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { imageError, videoError, IMAGE_TYPES, VIDEO_TYPES } from './utils'

const attachClass = 'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#172B2C]/16 px-3 text-[13px] hover:bg-[#FAF6F2] focus-within:ring-2 focus-within:ring-[#174B4E]/40'

// POST /social/posts needs a community the caller joined, then optional
// POST /social/posts/{id}/media (alt text required) and /video (transcript required).
// ensureJoined(id) joins the community first when needed and resolves to true on success.
export function PostComposer({ communities, defaultCommunityId, ensureJoined, onPosted }) {
  const { toast } = useToast()
  const [body, setBody] = useState('')
  const [pickedCommunity, setPickedCommunity] = useState('')
  const [image, setImage] = useState(null)
  const [imageAlt, setImageAlt] = useState('')
  const [video, setVideo] = useState(null)
  const [transcript, setTranscript] = useState('')
  const [posting, setPosting] = useState(false)

  const targetId = defaultCommunityId || pickedCommunity || ''

  const chooseFile = (check, setter) => e => {
    const file = e.target.files?.[0] || null
    e.target.value = ''
    const err = check(file)
    if (err) return toast(err, 'error')
    setter(file)
  }

  const reset = () => {
    setBody(''); setImage(null); setImageAlt(''); setVideo(null); setTranscript('')
  }

  const submit = async e => {
    e.preventDefault()
    if (posting || !body.trim()) return
    if (!targetId) return toast('اختر المجتمع الذي تريد النشر فيه', 'error')
    const fileErr = imageError(image) || videoError(video)
    if (fileErr) return toast(fileErr, 'error')
    if (image && !imageAlt.trim()) return toast('أدخل وصفاً بديلاً للصورة (مطلوب لقارئ الشاشة).', 'error')
    if (video && !transcript.trim()) return toast('أدخل النص المفرغ للفيديو (مطلوب لإتاحة الصم وضعاف السمع).', 'error')

    setPosting(true)
    try {
      if (!(await ensureJoined(targetId))) return
      const created = await socialApi.createPost({ communityId: targetId, body: body.trim() })
      const postId = pick(created, 'postId', 'id')
      let warning = ''
      if (postId && image) {
        try { await socialApi.addMedia(postId, image, imageAlt.trim()) } catch (err) { warning = errorMessage(err) || 'تم نشر النص ولكن تعذر رفع الصورة' }
      }
      if (postId && video) {
        try { await socialApi.addVideo(postId, video, transcript.trim()) } catch (err) { warning = errorMessage(err) || 'تم نشر النص ولكن تعذر رفع الفيديو' }
      }
      reset()
      toast(warning || 'تم نشر المنشور', warning ? 'error' : 'success')
      onPosted()
    } catch (err) {
      toast(errorMessage(err) || 'تعذر نشر المنشور', 'error')
    } finally {
      setPosting(false)
    }
  }

  return (
    <form onSubmit={submit} className={cn(cardClass, 'grid gap-3 p-4 sm:p-5')} aria-busy={posting}>
      <textarea rows={3} value={body} onChange={e => setBody(e.target.value)} placeholder='شارك منشوراً مع المجتمع…' aria-label='نص المنشور' className={fieldClass} />
      {!defaultCommunityId && (
        <select value={pickedCommunity} onChange={e => setPickedCommunity(e.target.value)} aria-label='المجتمع' className={fieldClass}>
          <option value=''>اختر المجتمع</option>
          {communities.map(c => <option key={c.id} value={c.id}>{c.joined ? c.name : `${c.name} (سيتم انضمامك)`}</option>)}
        </select>
      )}
      <div className='flex flex-wrap items-center gap-3'>
        <label className={attachClass}>
          <Image className='size-4 text-[#174B4E]' aria-hidden='true' />
          {image ? image.name : 'إرفاق صورة'}
          <input type='file' accept={IMAGE_TYPES.join(',')} className='sr-only' disabled={posting} onChange={chooseFile(imageError, setImage)} />
        </label>
        <label className={attachClass}>
          <Video className='size-4 text-[#174B4E]' aria-hidden='true' />
          {video ? video.name : 'إرفاق فيديو'}
          <input type='file' accept={VIDEO_TYPES.join(',')} className='sr-only' disabled={posting} onChange={chooseFile(videoError, setVideo)} />
        </label>
        {(image || video) && (
          <Button type='button' size='sm' variant='ghost' disabled={posting} onClick={() => { setImage(null); setImageAlt(''); setVideo(null); setTranscript('') }}>
            إزالة المرفقات
          </Button>
        )}
        <Button type='submit' className='ms-auto' disabled={posting || !body.trim()}>
          {posting ? 'جارٍ النشر…' : 'نشر'}
        </Button>
      </div>
      {image && (
        <input value={imageAlt} onChange={e => setImageAlt(e.target.value)} placeholder='وصف بديل للصورة (للمكفوفين وقارئ الشاشة)' aria-label='وصف بديل للصورة' required className={fieldClass} />
      )}
      {video && (
        <input value={transcript} onChange={e => setTranscript(e.target.value)} placeholder='نص مفرغ للفيديو (لإتاحة الصم وضعاف السمع)' aria-label='نص مفرغ للفيديو' required className={fieldClass} />
      )}
    </form>
  )
}
