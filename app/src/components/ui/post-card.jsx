import { useState } from 'react'
import {
  Ban, Bookmark, EyeOff, Flag, Link2, MoreHorizontal, Share2, UserMinus, UserPlus,
} from 'lucide-react'
import { AspectRatio } from '@/components/ui/aspect-ratio'
import { ImageZoom } from '@/components/ui/image-zoom'
import { Popover, PopoverPopup, PopoverTrigger } from '@/components/ui/popover'
import { Skeleton } from '@/components/ui/skeleton'
import {
  VideoPlayer,
  VideoPlayerCaptionsButton,
  VideoPlayerContent,
  VideoPlayerControlBar,
  VideoPlayerMuteButton,
  VideoPlayerPlayButton,
  VideoPlayerSeekBackwardButton,
  VideoPlayerSeekForwardButton,
  VideoPlayerTimeDisplay,
  VideoPlayerTimeRange,
  VideoPlayerVolumeRange,
} from '@/components/ui/video-player'
import { cn } from '@/lib/utils'

const FALLBACK_MEDIA = import.meta.env.VITE_FALLBACK_MEDIA_URL || ''

export function PostCardSkeleton({ className, ...props }) {
  return (
    <div
      className={cn(
        'flex size-full max-h-max flex-col gap-3.5 rounded-[14px] border border-ink/12 bg-surface p-5',
        className,
      )}
      {...props}
    >
      <div className='flex flex-row items-center gap-3'>
        <Skeleton className='size-11 shrink-0 rounded-full' />
        <div className='grid flex-1 gap-2'>
          <Skeleton className='h-4 w-1/3' />
          <Skeleton className='h-3 w-1/4' />
        </div>
      </div>
      <div className='grid gap-2'>
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-5/6' />
        <Skeleton className='h-4 w-2/3' />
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
          ? 'text-danger hover:bg-danger/10'
          : 'text-ink hover:bg-sand',
      )}
    >
      <Icon className='size-4 shrink-0' aria-hidden='true' />
      <span>{label}</span>
    </button>
  )
}

function PostActionsMenu({ menu }) {
  const [open, setOpen] = useState(false)

  if (!menu) return null
  const run = fn => () => { setOpen(false); fn?.() }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-haspopup='menu'
        aria-label='خيارات المنشور'
        className='flex size-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sand hover:text-ink focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-brand/25'
      >
        <MoreHorizontal className='size-5' aria-hidden='true' />
      </PopoverTrigger>

      <PopoverPopup
        align='end'
        side='bottom'
        sideOffset={6}
        role='menu'
        className='grid w-52 gap-0.5 p-1.5'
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
            <div className='my-1 h-px bg-ink/10' role='separator' />
            <MenuItem icon={EyeOff} label='غير مهتم' onClick={run(menu.onNotInterested)} />
          </>
        )}

        {/* Group 3: Follow / Unfollow / Block */}
        {!menu.isMine && (menu.onFollow || menu.onUnfollow || menu.onBlock) && (
          <>
            <div className='my-1 h-px bg-ink/10' role='separator' />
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
            <div className='my-1 h-px bg-ink/10' role='separator' />
            <MenuItem icon={Flag} label='الإبلاغ عن المنشور' danger onClick={run(menu.onReport)} />
          </>
        )}
      </PopoverPopup>
    </Popover>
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
            className='size-11 shrink-0 overflow-hidden rounded-full border border-ink/12 object-cover'
          />
        ) : (
          <span
            aria-hidden='true'
            className='flex size-11 shrink-0 items-center justify-center rounded-full border border-ink/12 bg-mint text-[15px] font-semibold text-brand'
          >
            {(authorName || '؟').slice(0, 1)}
          </span>
        )}
        <div className='flex min-w-0 flex-col'>
          <span className='truncate text-[15px] font-semibold leading-[1.35] text-ink'>
            {authorName || 'عضو'}
          </span>
          {(handle || subtitle) && (
            <div className='flex items-center gap-1.5 truncate text-[13px] text-ink-muted'>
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
      ? <span key={i} className='font-medium text-brand'>{part}</span>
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
        className='w-full cursor-pointer whitespace-pre-wrap text-start text-[15px] leading-[1.75] tracking-normal break-words text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25 rounded-lg'
      >
        <FormattedBody text={body} />
      </button>
    )
  }
  return (
    <div className='whitespace-pre-wrap text-[15px] leading-[1.75] tracking-normal break-words text-ink'>
      <FormattedBody text={body} />
    </div>
  )
}

// Feed media keeps one shape per post. The real ratio is measured on load and
// clamped between 4:5 (portrait) and 1.91:1 (landscape) so no post becomes a
// thin strip or a screen-tall column. Ratios are cached per URL so a card that
// remounts (scroll, filter, refetch) gets the right height before the file loads.
const MIN_RATIO = 4 / 5
const MAX_RATIO = 1.91
const DEFAULT_IMAGE_RATIO = 4 / 3
const DEFAULT_VIDEO_RATIO = 16 / 9
const ratioCache = new Map()

const clampRatio = r => Math.min(MAX_RATIO, Math.max(MIN_RATIO, r))

function useMediaRatio(src, fallback) {
  const [measured, setMeasured] = useState(() => ({ src, ratio: ratioCache.get(src) ?? null }))
  const natural = measured.src === src ? measured.ratio : (ratioCache.get(src) ?? null)

  const report = (w, h) => {
    if (!(w > 0 && h > 0)) return
    const r = w / h
    ratioCache.set(src, r)
    setMeasured(prev => (prev.src === src && prev.ratio === r ? prev : { src, ratio: r }))
  }

  const frame = clampRatio(natural ?? fallback)
  // Inside the range the frame matches the file exactly; outside it, letterbox.
  const fits = natural != null && Math.abs(frame - natural) < 0.01
  return { frame, fits, loaded: natural != null, report }
}

function PostImage({ src, alt, onError }) {
  const { frame, fits, loaded, report } = useMediaRatio(src, DEFAULT_IMAGE_RATIO)

  return (
    <AspectRatio
      ratio={frame}
      className='rounded-xl border border-ink/12 bg-sand transition-[aspect-ratio] duration-200 **:data-rmiz:absolute **:data-rmiz:inset-0 **:data-rmiz-content:absolute **:data-rmiz-content:inset-0'
    >
      {!loaded && <Skeleton className='absolute inset-0 rounded-none' />}
      {loaded && !fits && (
        <img
          src={src}
          alt=''
          aria-hidden='true'
          className='absolute inset-0 size-full scale-110 object-cover opacity-50 blur-2xl'
        />
      )}
      <ImageZoom
        src={src}
        alt={alt}
        loading='lazy'
        decoding='async'
        ref={el => { if (el?.complete) report(el.naturalWidth, el.naturalHeight) }}
        onLoad={e => report(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)}
        onError={onError}
        className={cn(
          'absolute inset-0 size-full transition-opacity duration-200',
          fits ? 'object-cover' : 'object-contain',
          loaded ? 'opacity-100' : 'opacity-0',
        )}
      />
    </AspectRatio>
  )
}

export function PostMedia({ imageUrl, imageAlt, videoUrl, transcript }) {
  const [failedImg, setFailedImg] = useState(null)
  const video = useMediaRatio(videoUrl, DEFAULT_VIDEO_RATIO)
  if (!imageUrl && !videoUrl && !transcript) return null
  const resolvedImg = imageUrl ? (failedImg === imageUrl ? FALLBACK_MEDIA : imageUrl) : null

  return (
    <div className='flex flex-col gap-3'>
      {videoUrl && (
        <VideoPlayer>
          <AspectRatio ratio={video.frame} className='bg-black transition-[aspect-ratio] duration-200'>
            <VideoPlayerContent
              src={videoUrl}
              preload='metadata'
              onLoadedMetadata={e => video.report(e.currentTarget.videoWidth, e.currentTarget.videoHeight)}
              className='absolute inset-0 size-full max-h-none object-contain'
            />
          </AspectRatio>
          <VideoPlayerControlBar>
            <VideoPlayerPlayButton />
            <VideoPlayerSeekBackwardButton />
            <VideoPlayerSeekForwardButton />
            <VideoPlayerTimeRange />
            <VideoPlayerTimeDisplay showDuration />
            <VideoPlayerCaptionsButton />
            <VideoPlayerMuteButton />
            <VideoPlayerVolumeRange />
          </VideoPlayerControlBar>
        </VideoPlayer>
      )}
      {resolvedImg && (
        <PostImage
          key={resolvedImg}
          src={resolvedImg}
          alt={imageAlt || 'صورة مرفقة مع المنشور'}
          onError={() => { if (failedImg !== imageUrl) setFailedImg(imageUrl) }}
        />
      )}
      {transcript && (
        <div className='rounded-xl border border-brand/20 bg-sky-faint px-4 py-3 text-[14px] leading-[1.7] text-ink'>
          <p className='text-[12px] font-semibold text-brand'>تفريغ الفيديو</p>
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
  modalChildren: _modalChildren,
  authorId: _authorId,
  className,
  ...props
}) {
  return (
    <article
      aria-busy={uploading || undefined}
      style={{ contentVisibility: 'auto' }}
      className={cn(
        'relative flex h-fit w-full flex-col gap-3.5 overflow-hidden rounded-[14px] border border-ink/12 bg-surface p-5 shadow-[0_1px_3px_rgba(23,43,44,0.04)] transition-opacity duration-300',
        uploading && 'pointer-events-none select-none opacity-60',
        className,
      )}
      {...props}
    >
      {/* Top animated upload loading bar when posting */}
      {uploading && (
        <div className='absolute inset-x-0 top-0 h-1 overflow-hidden bg-mint' role='progressbar' aria-label='جارٍ رفع المنشور'>
          <div className='h-full w-2/5 rounded-full bg-brand-solid' style={{ animation: 'hw-upload-bar 1.2s ease-in-out infinite' }} />
        </div>
      )}

      {uploading && (
        <p className='text-[12px] font-medium text-brand'>جارٍ نشر المنشور…</p>
      )}

      <PostHeader
        authorName={authorName}
        avatarUrl={avatarUrl}
        handle={handle}
        subtitle={subtitle}
        menu={uploading ? null : menu}
        action={headerAction}
      />
      <PostBody body={body} />
      <PostMedia
        imageUrl={imageUrl}
        imageAlt={imageAlt}
        videoUrl={videoUrl}
        transcript={transcript}
      />
      {footer}
      {children}
    </article>
  )
}

export default PostCard
