import { useRef, useState } from 'react'
import { FileText, Image, Video } from 'lucide-react'
import { cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { feed as feedApi, social as socialApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { pick } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { UserAvatar } from '@/components/user-avatar'
import { useStore } from '@/lib/store'
import { IMAGE_TYPES, VIDEO_TYPES, actionClass } from './utils'

const POST_KINDS = [
  { id: 'text', label: 'نص', icon: FileText },
  { id: 'photo', label: 'صورة', icon: Image },
  { id: 'video', label: 'فيديو', icon: Video },
]

const fileLabelClass = 'inline-flex min-h-10 w-fit cursor-pointer items-center gap-2 rounded-lg border border-[#172B2C]/16 px-3 text-[13px] font-medium hover:bg-[#FAF6F2]'

// "Start a post" box: text, photo (with required alt text) or video (with required transcript).
// The post is created with POST /posts, then the file goes to /social/posts/{id}/media or /video.
export function PostComposer({ authorName, onPosted, onOptimisticStart, onOptimisticFinish }) {
  const { toast } = useToast()
  const { me } = useStore()
  const [kind, setKind] = useState('text')
  const [body, setBody] = useState('')
  const [file, setFile] = useState(null)
  const [alt, setAlt] = useState('')
  const [transcript, setTranscript] = useState('')
  const [posting, setPosting] = useState(false)
  const busy = useRef(false)

  const reset = () => { setBody(''); setAlt(''); setTranscript(''); setFile(null); setKind('text') }

  const validate = () => {
    if (kind === 'photo' && file) {
      if (!IMAGE_TYPES.includes(file.type)) return 'صيغة الصورة غير مدعومة. استخدم JPG أو PNG أو WebP أو GIF.'
      if (!alt.trim()) return 'اكتب وصفاً نصياً للصورة قبل النشر.'
    }
    if (kind === 'video' && file) {
      if (!VIDEO_TYPES.includes(file.type)) return 'صيغة الفيديو غير مدعومة. استخدم MP4 أو WebM فقط.'
      if (!transcript.trim()) return 'أدخل نص التفريغ للفيديو قبل النشر.'
    }
    return ''
  }

  const submit = async e => {
    e.preventDefault()
    if (!body.trim() || busy.current) return
    const problem = validate()
    if (problem) return toast(problem, 'error')

    busy.current = true
    setPosting(true)

    const currentBody = body.trim()
    const currentKind = kind
    const currentFile = file
    const currentAlt = alt.trim()
    const currentTranscript = transcript.trim()
    const tempId = `pending-${Date.now()}`
    const previewUrl = currentFile && currentKind === 'photo' ? URL.createObjectURL(currentFile) : ''

    onOptimisticStart?.({
      id: tempId,
      authorId: me?.user_id || '',
      authorName: authorName || me?.display_name || 'أنت',
      authorAvatar: me?.avatar || '',
      body: currentBody,
      imageUrl: previewUrl,
      imageAlt: currentAlt || 'صورة مرفقة',
      videoUrl: '',
      transcript: currentKind === 'video' ? currentTranscript : '',
      createdAt: new Date().toISOString(),
      likesCount: 0,
      repostsCount: 0,
      commentsCount: 0,
      liked: false,
      reposted: false,
      uploading: true,
    })
    reset()

    try {
      const created = await feedApi.createPost({
        kind: currentKind,
        body: currentBody,
        media_alt: currentKind === 'photo' && currentAlt ? currentAlt : undefined,
        transcript: currentKind === 'video' && currentTranscript ? currentTranscript : undefined,
      })
      const postId = pick(created, 'postId', 'id', 'post_id')
      let warning = ''
      if (postId && currentFile && currentKind === 'photo') {
        try { await socialApi.addMedia(postId, currentFile, currentAlt) } catch (err) { warning = errorMessage(err) || 'تم نشر النص ولكن تعذر رفع الصورة' }
      }
      if (postId && currentFile && currentKind === 'video') {
        try { await socialApi.addVideo(postId, currentFile, currentTranscript) } catch (err) { warning = errorMessage(err) || 'تم نشر النص ولكن تعذر رفع الفيديو' }
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      toast(warning || 'تم نشر المنشور', warning ? 'error' : undefined)
      await onPosted?.()
      onOptimisticFinish?.(tempId, true)
    } catch (err) {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
      onOptimisticFinish?.(tempId, false)
      toast(errorMessage(err) || 'تعذر نشر المنشور', 'error')
    } finally {
      busy.current = false
      setPosting(false)
    }
  }

  return (
    <form onSubmit={submit} className={`${cardClass} grid gap-4 p-4 sm:p-5`} aria-busy={posting || undefined}>
      <div className='flex items-start gap-3'>
        <UserAvatar userId={me?.user_id} name={authorName} />
        <textarea
          id='post-composer-input'
          rows={2}
          aria-label='نص المنشور'
          placeholder='اكتب منشوراً يراه متابعوك'
          value={body}
          maxLength={5000}
          onChange={e => setBody(e.target.value)}
          className={cn(fieldClass, 'min-h-12 leading-[1.7]')}
        />
      </div>

      {kind === 'photo' && (
        <div className='grid gap-2 sm:ps-[52px]'>
          <label className={fileLabelClass}>
            <Image className='size-4 text-[#174B4E]' aria-hidden='true' />
            {file ? file.name : 'اختر صورة (JPG / PNG / WebP)'}
            <input type='file' accept={IMAGE_TYPES.join(',')} className='sr-only' onChange={e => setFile(e.target.files?.[0] || null)} />
          </label>
          <label htmlFor='post-alt' className='text-[14px] font-medium text-[#172B2C]'>وصف نصي للصورة</label>
          <input
            id='post-alt'
            aria-describedby='post-alt-hint'
            value={alt}
            maxLength={500}
            onChange={e => setAlt(e.target.value)}
            placeholder='مثال: صورة لمساحة العمل المهيأة'
            className={cn(fieldClass, 'min-h-10')}
          />
          <p id='post-alt-hint' className='text-[13px] text-[#595959]'>يقرؤه مستخدمو قارئ الشاشة بدلاً من الصورة</p>
        </div>
      )}

      {kind === 'video' && (
        <div className='grid gap-2 sm:ps-[52px]'>
          <label className={fileLabelClass}>
            <Video className='size-4 text-[#174B4E]' aria-hidden='true' />
            {file ? file.name : 'اختر فيديو (MP4 / WebM)'}
            <input type='file' accept={VIDEO_TYPES.join(',')} className='sr-only' onChange={e => setFile(e.target.files?.[0] || null)} />
          </label>
          <label htmlFor='post-transcript' className='text-[14px] font-medium text-[#172B2C]'>نص الترجمة أو التفريغ للفيديو</label>
          <input
            id='post-transcript'
            aria-describedby='post-transcript-hint'
            value={transcript}
            maxLength={5000}
            onChange={e => setTranscript(e.target.value)}
            placeholder='اكتب ملخص أو تفريغ الكلام في الفيديو'
            className={cn(fieldClass, 'min-h-10')}
          />
          <p id='post-transcript-hint' className='text-[13px] text-[#595959]'>يتيح المحتوى للصم وضعاف السمع</p>
        </div>
      )}

      <div className='flex flex-wrap items-center justify-between gap-3 border-t border-[#172B2C]/10 pt-4'>
        <div className='flex flex-wrap items-center gap-1' role='group' aria-label='نوع المنشور'>
          {POST_KINDS.map(t => {
            const Icon = t.icon
            return (
              <button
                key={t.id}
                type='button'
                aria-pressed={kind === t.id}
                disabled={posting}
                onClick={() => { setKind(t.id); setFile(null) }}
                className={actionClass(kind === t.id)}
              >
                <Icon className='size-4' aria-hidden='true' /> {t.label}
              </button>
            )
          })}
        </div>
        <Button type='submit' disabled={posting || !body.trim()} className='h-10 px-5'>
          {posting ? 'جارٍ النشر…' : 'نشر'}
        </Button>
      </div>
    </form>
  )
}
