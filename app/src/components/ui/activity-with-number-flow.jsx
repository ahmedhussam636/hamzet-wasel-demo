import NumberFlow from '@number-flow/react'
import clsx from 'clsx'
import { Bookmark, ChartNoAxesColumn, Heart, MessageCircle, Repeat, Share2 } from 'lucide-react'

const format = {
  notation: 'compact',
  compactDisplay: 'short',
  roundingMode: 'trunc',
}

// Image-2 style action row: Like, Comment, Repost, Share grouped at start; Bookmark pinned at far end.
export default function Activity({
  likes = 0,
  reposts = 0,
  comments,
  views,
  liked = false,
  reposted = false,
  bookmarked = false,
  commentsOpen = false,
  onLike,
  onRepost,
  onComment,
  onBookmark,
  onShare,
  disabled = false,
  className,
}) {
  return (
    <div
      className={clsx(
        'flex w-full select-none items-center justify-between gap-2 text-[13px] text-[#595959] sm:text-[14px]',
        className,
      )}
    >
      <div className='flex items-center gap-4 sm:gap-5'>
        {/* Like */}
        {onLike && (
          <button
            type='button'
            disabled={disabled}
            aria-pressed={liked}
            aria-label={`إعجاب (${likes})`}
            title='إعجاب'
            onClick={onLike}
            className={clsx(
              'group inline-flex min-h-9 items-center gap-1.5 rounded-lg transition-colors hover:text-[#E14A22] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
              liked && 'font-medium text-[#E14A22]',
            )}
          >
            <span className='relative flex items-center justify-center before:absolute before:-inset-2 before:rounded-full before:transition-colors before:group-hover:bg-[#E14A22]/10'>
              <Heart
                absoluteStrokeWidth
                className={clsx(
                  'size-[18px] transition-transform duration-200 group-active:scale-80',
                  liked && 'fill-current',
                )}
                aria-hidden='true'
              />
            </span>
            <NumberFlow willChange continuous value={Number(likes) || 0} format={format} />
          </button>
        )}

        {/* Comment */}
        {onComment && (
          <button
            type='button'
            disabled={disabled}
            aria-expanded={commentsOpen}
            aria-label={`تعليقات (${comments ?? 0})`}
            title='تعليق'
            onClick={onComment}
            className={clsx(
              'group inline-flex min-h-9 items-center gap-1.5 rounded-lg transition-colors hover:text-[#174B4E] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
              commentsOpen && 'font-medium text-[#174B4E]',
            )}
          >
            <span className='relative flex items-center justify-center before:absolute before:-inset-2 before:rounded-full before:transition-colors before:group-hover:bg-[#174B4E]/10'>
              <MessageCircle
                absoluteStrokeWidth
                className='size-[18px] transition-transform duration-200 group-active:scale-85'
                aria-hidden='true'
              />
            </span>
            <NumberFlow willChange continuous value={Number(comments) || 0} format={format} />
          </button>
        )}

        {/* Repost */}
        {onRepost && (
          <button
            type='button'
            disabled={disabled}
            aria-pressed={reposted}
            aria-label={`إعادة نشر (${reposts})`}
            title='إعادة نشر'
            onClick={onRepost}
            className={clsx(
              'group inline-flex min-h-9 items-center gap-1.5 rounded-lg transition-colors hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
              reposted && 'font-medium text-emerald-600',
            )}
          >
            <span className='relative flex items-center justify-center before:absolute before:-inset-2 before:rounded-full before:transition-colors before:group-hover:bg-emerald-500/10'>
              <Repeat
                absoluteStrokeWidth
                className='size-[18px] transition-transform duration-200 group-active:scale-85'
                aria-hidden='true'
              />
            </span>
            <NumberFlow willChange continuous value={Number(reposts) || 0} format={format} />
          </button>
        )}

        {/* Share */}
        {onShare && (
          <button
            type='button'
            disabled={disabled}
            aria-label='مشاركة'
            title='مشاركة'
            onClick={onShare}
            className='group inline-flex size-9 items-center justify-center rounded-lg transition-colors hover:text-[#174B4E] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/25'
          >
            <span className='relative flex items-center justify-center before:absolute before:-inset-2 before:rounded-full before:transition-colors before:group-hover:bg-[#174B4E]/10'>
              <Share2
                absoluteStrokeWidth
                className='size-[18px] transition-transform duration-200 group-active:scale-85'
                aria-hidden='true'
              />
            </span>
          </button>
        )}

        {/* Optional Views */}
        {views != null && (
          <span className='inline-flex items-center gap-1.5 text-[#595959]'>
            <ChartNoAxesColumn absoluteStrokeWidth className='size-[18px]' aria-hidden='true' />
            <NumberFlow willChange continuous value={Number(views) || 0} format={format} />
          </span>
        )}
      </div>

      {/* Bookmark pinned to far end (like Image 2) */}
      {onBookmark && (
        <button
          type='button'
          disabled={disabled}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? 'إزالة من المحفوظات' : 'حفظ المنشور'}
          title={bookmarked ? 'إزالة من المحفوظات' : 'حفظ المنشور'}
          onClick={onBookmark}
          className={clsx(
            'group inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors hover:text-[#D97706] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
            bookmarked && 'text-[#D97706]',
          )}
        >
          <span className='relative flex items-center justify-center before:absolute before:-inset-2 before:rounded-full before:transition-colors before:group-hover:bg-[#D97706]/10'>
            <Bookmark
              absoluteStrokeWidth
              className={clsx(
                'size-[18px] transition-transform duration-200 group-active:scale-85',
                bookmarked && 'fill-current',
              )}
              aria-hidden='true'
            />
          </span>
        </button>
      )}
    </div>
  )
}

export { Activity }
