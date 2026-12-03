import { useEffect, useRef, useState } from 'react'
import {
  Ban, Bookmark, EyeOff, Flag, Link2, MoreHorizontal, Share2, UserMinus, UserPlus, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const FALLBACK_MEDIA = 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80'

export function PostCardSkeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        'flex size-full max-h-max min-w-72 flex-col gap-3 rounded-2xl border border-[#172B2C]/12 bg-white p-5',
        className,
      )}
      {...props}
    >
      <div className='flex flex-row gap-3'>
        <div className='size-11 shrink-0 animate-pulse rounded-full bg-[#172B2C]/10' />
        <div className='grid flex-1 gap-2 py-1'>
          <div className='h-4 w-1/3 animate-pulse rounded-md bg-[#172B2C]/10' />
          <div className='h-3 w-1/4 animate-pulse rounded-md bg-[#172B2C]/10' />
        </div>
      </div>
      <div className='h-20 w-full animate-pulse rounded-md bg-[#172B2C]/10' />
    </div>
  )
}

export function ImageLightbox({ src, alt, onClose }) {
  useEffect(() => {
    if (!src) return undefined
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [src, onClose])

  if (!src) return null
  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-label='معاينة الصورة'
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs'
      onClick={onClose}
    >
      <button
        type='button'
        onClick={onClose}
        aria-label='إغلاق الصورة'
        className='fixed end-4 top-4 flex size-11 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25'
      >
        <X className='size-6' aria-hidden='true' />
      </button>
      <img
        src={src}
        alt={alt || 'صورة المنشور'}
        onClick={e => e.stopPropagation()}
        className='max-h-[90vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl'
      />
    </div>
  )
}

export function PostModal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-label={title || 'تفاصيل المنشور'}
      className='fixed inset-0 z-40 flex items-center justify-center bg-[#172B2C]/55 p-4 backdrop-blur-xs'
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className='enter relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#172B2C]/14 bg-white p-5 shadow-2xl sm:p-6'
      >
        <button
          type='button'
          onClick={onClose}
          aria-label='إغلاق المنشور'
          className='absolute end-4 top-4 flex size-9 items-center justify-center rounded-full text-[#595959] transition-colors hover:bg-[#172B2C]/8 hover:text-[#172B2C]'
        >
          <X className='size-5' aria-hidden='true' />
        </button>
        {children}
      </div>
    </div>
  )
}

function MenuItem({ icon: Icon, label, onClick, danger = false }) {
  return (
    <button
      type='button'
      role='menuitem'
      onClick={onClick}
      className={cn(
        'flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-start text-[14px] font-medium transition-colors',
        danger
          ? 'text-[#D93E39] hover:bg-[#D93E39]/10'
          : 'text-[#172B2C] hover:bg-[#FAF6F2]',
      )}
    >
      <Icon className='size-4 shrink-0' aria-hidden='true' />
      <span>{label}</span>
    </button>
  )
}

function PostActionsMenu({ menu }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onOutside = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onOutside)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!menu) return null
  const run = fn => () => { setOpen(false); fn?.() }

  return (
    <div ref={ref} className='relative'>
      <button
        type='button'
        aria-haspopup='menu'
        aria-expanded={open}
        aria-label='خيارات المنشور'
        onClick={() => setOpen(o => !o)}
        className='flex size-9 items-center justify-center rounded-full text-[#595959] transition-colors hover:bg-[#FAF6F2] hover:text-[#172B2C] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
      >
        <MoreHorizontal className='size-5' aria-hidden='true' />
      </button>

      {open && (
        <div
          role='menu'
          className='enter absolute end-0 top-10 z-30 grid w-52 gap-0.5 rounded-2xl border border-[#172B2C]/14 bg-white p-1.5 shadow-[0_12px_32px_rgba(23,43,44,0.12)]'
        >
          {/* Group 1: Save, Copy Link, Share Via */}
          {menu.onSave && (
            <MenuItem
              icon={Bookmark}
              label={menu.saved ? 'إزالة من المحفوظات' : 'حفظ المنشور'}
              onClick={run(menu.onSave)}
            />
          )}
          {menu.onCopyLink && (
            <MenuItem icon={Link2} label='نسخ الرابط' onClick={run(menu.onCopyLink)} />
          )}
          {menu.onShareVia && (
            <MenuItem icon={Share2} label='مشاركة عبر…' onClick={run(menu.onShareVia)} />
          )}

          {/* Group 2: Not interested */}
          {menu.onNotInterested && (
            <>
              <div className='my-1 h-px bg-[#172B2C]/10' role='separator' />
              <MenuItem icon={EyeOff} label='غير مهتم' onClick={run(menu.onNotInterested)} />
            </>
          )}

          {/* Group 3: Follow / Unfollow / Block */}
          {!menu.isMine && (menu.onFollow || menu.onUnfollow || menu.onBlock) && (
            <>
              <div className='my-1 h-px bg-[#172B2C]/10' role='separator' />
              {!menu.following && menu.onFollow && (
                <MenuItem icon={UserPlus} label='متابعة' onClick={run(menu.onFollow)} />
              )}
              {menu.following && menu.onUnfollow && (
                <MenuItem icon={UserMinus} label='إلغاء المتابعة' onClick={run(menu.onUnfollow)} />
              )}
              {menu.onBlock && (
                <MenuItem icon={Ban} label='حظر المستخدم' onClick={run(menu.onBlock)} />
              )}
            </>
          )}

          {/* Group 4: Report post */}
          {menu.onReport && (
            <>
              <div className='my-1 h-px bg-[#172B2C]/10' role='separator' />
              <MenuItem icon={Flag} label='الإبلاغ عن المنشور' danger onClick={run(menu.onReport)} />
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function PostHeader({ authorName, avatarUrl, handle, subtitle, menu, action }) {
  const [failedAvatar, setFailedAvatar] = useState(null)
  const showAvatar = avatarUrl && failedAvatar !== avatarUrl

  return (
    <div className='flex flex-row items-center justify-between gap-3 tracking-normal'>
      <div className='flex min-w-0 items-center gap-3'>
        {showAvatar ? (
          <img
            src={avatarUrl}
            alt={authorName || 'صورة العضو'}
            height={44}
            width={44}
            onError={() => setFailedAvatar(avatarUrl)}
            className='size-11 shrink-0 overflow-hidden rounded-full border border-[#172B2C]/12 object-cover'
          />
        ) : (
          <span
            aria-hidden='true'
            className='flex size-11 shrink-0 items-center justify-center rounded-full border border-[#172B2C]/12 bg-[#E3EFEF] text-[15px] font-semibold text-[#174B4E]'
          >
            {(authorName || '؟').slice(0, 1)}
          </span>
        )}
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-[15px] font-semibold leading-[1.35] text-[#172B2C]'>
            {authorName || 'عضو'}
          </span>
          {(handle || subtitle) && (
            <div className='flex items-center gap-1.5 truncate text-[13px] text-[#595959]'>
              {handle && <bdi dir='ltr'>{handle}</bdi>}
              {handle && subtitle && <span aria-hidden='true'>·</span>}
              {subtitle && <span>{subtitle}</span>}
            </div>
          )}
        </div>
      </div>

      <div className='flex shrink-0 items-center gap-1'>
        {action}
        <PostActionsMenu menu={menu} />
      </div>
    </div>
  )
}

// Renders post text while styling #hashtags in teal (like Image 2)
function FormattedBody({ text }) {
  const parts = String(text || '').split(/(#[\p{L}\p{N}_]+)/gu)
  return parts.map((part, i) =>
    part.startsWith('#')
      ? <span key={i} className='font-medium text-[#174B4E]'>{part}</span>
      : <span key={i}>{part}</span>,
  )
}

export function PostBody({ body, onClick }) {
  if (!body) return null
  if (onClick) {
    return (
      <button
        type='button'
        onClick={onClick}
        className='w-full cursor-pointer whitespace-pre-wrap text-start text-[15px] leading-[1.75] tracking-normal break-words text-[#172B2C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B4E]/25 rounded-lg'
      >
        <FormattedBody text={body} />
      </button>
    )
  }
  return (
    <div className='whitespace-pre-wrap text-[15px] leading-[1.75] tracking-normal break-words text-[#172B2C]'>
      <FormattedBody text={body} />
    </div>
  )
}

export function PostMedia({ imageUrl, imageAlt, videoUrl, transcript, onImageClick }) {
  const [failedImg, setFailedImg] = useState(null)
  if (!imageUrl && !videoUrl && !transcript) return null
  const resolvedImg = imageUrl ? (failedImg === imageUrl ? FALLBACK_MEDIA : imageUrl) : null

  return (
    <div className='flex flex-col gap-3'>
      {videoUrl && (
        <video
          controls
          playsInline
          className='max-h-[460px] w-full rounded-2xl border border-[#172B2C]/12 bg-black shadow-xs'
        >
          <source src={videoUrl} type='video/mp4' />
          متصفحك لا يدعم تشغيل الفيديو.
        </video>
      )}
      {resolvedImg && (
        <button
          type='button'
          onClick={() => onImageClick?.(resolvedImg, imageAlt)}
          className='group relative block w-full overflow-hidden rounded-2xl border border-[#172B2C]/12 bg-[#FAF6F2] text-start shadow-xs focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
          aria-label='فتح الصورة بالحجم الكامل'
        >
          <img
            src={resolvedImg}
            alt={imageAlt || 'صورة مرفقة مع المنشور'}
            loading='lazy'
            onError={() => { if (failedImg !== imageUrl) setFailedImg(imageUrl) }}
            className='max-h-[460px] w-full object-cover'
          />
        </button>
      )}
      {transcript && (
        <div className='rounded-xl border border-[#174B4E]/20 bg-[#F4F9F9] px-4 py-3 text-[14px] leading-[1.7] text-[#172B2C]'>
          <p className='text-[12px] font-semibold text-[#174B4E]'>تفريغ الفيديو</p>
          <p className='mt-0.5'>{transcript}</p>
        </div>
      )}
    </div>
  )
}

export function PostCard({
  authorName,
  avatarUrl,
  handle,
  subtitle,
  menu,
  headerAction,
  body,
  imageUrl,
  imageAlt,
  videoUrl,
  transcript,
  footer,
  children,
  uploading = false,
  enableModal = true,
  modalChildren,
  className,
  ...props
}) {
  const [lightbox, setLightbox] = useState(null)
  const [postOpen, setPostOpen] = useState(false)

  return (
    <>
      <article
        aria-busy={uploading || undefined}
        style={{ contentVisibility: 'auto' }}
        className={cn(
          'relative flex h-fit w-full flex-col gap-3.5 overflow-hidden rounded-2xl border border-[#172B2C]/14 bg-white p-5 shadow-[0_1px_2px_rgba(23,43,44,0.04)] transition-opacity duration-300',
          uploading && 'pointer-events-none select-none opacity-60',
          className,
        )}
        {...props}
      >
        {/* Top animated upload loading bar when posting */}
        {uploading && (
          <div className='absolute inset-x-0 top-0 h-1 overflow-hidden bg-[#E3EFEF]' role='progressbar' aria-label='جارٍ رفع المنشور'>
            <div className='h-full w-2/5 rounded-full bg-[#174B4E]' style={{ animation: 'hw-upload-bar 1.2s ease-in-out infinite' }} />
          </div>
        )}

        {uploading && (
          <p className='text-[12px] font-medium text-[#174B4E]'>جارٍ نشر المنشور…</p>
        )}

        <PostHeader
          authorName={authorName}
          avatarUrl={avatarUrl}
          handle={handle}
          subtitle={subtitle}
          menu={uploading ? null : menu}
          action={headerAction}
        />
        <PostBody body={body} onClick={!uploading && enableModal ? () => setPostOpen(true) : undefined} />
        <PostMedia
          imageUrl={imageUrl}
          imageAlt={imageAlt}
          videoUrl={videoUrl}
          transcript={transcript}
          onImageClick={(src, alt) => { if (!uploading) setLightbox({ src, alt }) }}
        />
        {footer}
        {children}
      </article>

      {enableModal && !uploading && (
        <PostModal open={postOpen} onClose={() => setPostOpen(false)} title={`منشور ${authorName || ''}`}>
          <div className='grid gap-4 pe-6'>
            <PostHeader authorName={authorName} avatarUrl={avatarUrl} handle={handle} subtitle={subtitle} />
            <PostBody body={body} />
            <PostMedia
              imageUrl={imageUrl}
              imageAlt={imageAlt}
              videoUrl={videoUrl}
              transcript={transcript}
              onImageClick={(src, alt) => setLightbox({ src, alt })}
            />
            {footer}
            {modalChildren ?? children}
          </div>
        </PostModal>
      )}

      <ImageLightbox src={lightbox?.src} alt={lightbox?.alt} onClose={() => setLightbox(null)} />
    </>
  )
}

export default PostCard
