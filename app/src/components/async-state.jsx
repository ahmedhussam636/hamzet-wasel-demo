import { RefreshCw, WifiOff } from 'lucide-react'
import { Alert, Empty } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { errorMessage } from '@/lib/api/client'
import { cn } from '@/lib/utils'

// Structured Skeleton placeholders while a list loads; aria-busy informs screen readers
export function LoadingBlock({ label = 'جاري التحميل', rows = 3, className }) {
  return (
    <div role='status' aria-busy='true' aria-live='polite' className={cn('grid gap-3', className)}>
      <span className='sr-only'>{label}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className='grid gap-3 rounded-[14px] border border-ink/10 bg-surface p-4'
        >
          <div className='flex items-center gap-3'>
            <Skeleton className='size-10 shrink-0 rounded-full' />
            <div className='grid flex-1 gap-2'>
              <Skeleton className='h-4 w-2/5' />
              <Skeleton className='h-3 w-1/4' />
            </div>
          </div>
          <div className='grid gap-2'>
            <Skeleton className='h-3.5 w-full' />
            <Skeleton className='h-3.5 w-3/4' />
          </div>
        </div>
      ))}
    </div>
  )
}

export function ErrorBlock({ error, onRetry, title = 'تعذر تحميل البيانات', className }) {
  const offline = error?.code === 'NETWORK' || error?.code === 'TIMEOUT'
  return (
    <Alert
      tone='error'
      title={title}
      className={className}
      action={onRetry && (
        <Button type='button' size='sm' variant='outline' onClick={onRetry} className='border-danger/40 text-danger hover:bg-danger/8'>
          {offline ? <WifiOff className='size-3.5' aria-hidden='true' /> : <RefreshCw className='size-3.5' aria-hidden='true' />}
          إعادة المحاولة
        </Button>
      )}
    >
      {errorMessage(error)}
    </Alert>
  )
}

// One component for the three states every API-backed list has: loading, failed, empty.
// state comes from useAsync. children is a function of the loaded data.
export function AsyncState({ state, children, empty, isEmpty, loadingLabel, rows, errorTitle, className }) {
  const { data, error, loading, reload } = state
  if (data === undefined) {
    if (error) return <ErrorBlock error={error} onRetry={reload} title={errorTitle} className={className} />
    if (loading) return <LoadingBlock label={loadingLabel} rows={rows} className={className} />
  }
  const emptyNow = isEmpty ? isEmpty(data) : (Array.isArray(data) ? data.length === 0 : data == null)
  return (
    <>
      {error && <ErrorBlock error={error} onRetry={reload} title='تعذر تحديث البيانات' className={className} />}
      {emptyNow ? (typeof empty === 'string' ? <Empty>{empty}</Empty> : empty ?? null) : children(data)}
    </>
  )
}

// Full-screen AppShell Skeleton while a saved session is being restored
export function FullScreenLoader({ label = 'جاري استعادة جلستك' }) {
  return (
    <div
      className='min-h-screen bg-sand'
      role='status'
      aria-busy='true'
      aria-live='polite'
    >
      <span className='sr-only'>{label}</span>

      {/* Fixed 250px start sidebar skeleton */}
      <aside className='hidden lg:fixed lg:inset-y-0 lg:start-0 lg:flex lg:w-[250px] lg:flex-col lg:border-e lg:border-ink/10 lg:bg-surface'>
        <div className='flex h-16 items-center border-b border-ink/8 px-5'>
          <Skeleton className='h-7 w-28 rounded-lg' />
        </div>
        <div className='grid flex-1 content-start gap-2.5 px-3 py-5'>
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className='flex h-11 items-center gap-3 px-3'>
              <Skeleton className='size-5 shrink-0 rounded-md' />
              <Skeleton className='h-4 flex-1' />
            </div>
          ))}
        </div>
        <div className='border-t border-ink/10 p-3'>
          <div className='flex items-center gap-2.5 p-2'>
            <Skeleton className='size-9 shrink-0 rounded-full' />
            <div className='grid flex-1 gap-1.5'>
              <Skeleton className='h-3.5 w-24' />
              <Skeleton className='h-3 w-16' />
            </div>
          </div>
        </div>
      </aside>

      {/* Main workspace skeleton beside sidebar */}
      <div className='flex min-h-screen flex-col lg:ps-[250px]'>
        {/* Sticky top bar skeleton */}
        <header className='sticky top-0 z-30 border-b border-ink/10 bg-surface'>
          <div className='mx-auto flex h-16 max-w-[1080px] items-center justify-between gap-4 px-4 sm:px-6'>
            <Skeleton className='h-5 w-28' />
            <Skeleton className='h-9 w-full max-w-[320px] rounded-xl' />
            <div className='flex items-center gap-2'>
              <Skeleton className='h-9 w-20 rounded-xl' />
              <Skeleton className='h-9 w-20 rounded-full' />
              <Skeleton className='hidden h-9 w-28 rounded-xl sm:block' />
            </div>
          </div>
        </header>

        {/* Central feed + left rail skeletons */}
        <div className='mx-auto grid w-full max-w-[1080px] flex-1 gap-7 px-4 py-6 sm:px-6 xl:grid-cols-[minmax(0,690px)_316px] xl:justify-center'>
          <div className='grid content-start gap-5'>
            <div className='flex items-end justify-between gap-3'>
              <div className='grid gap-2'>
                <Skeleton className='h-3.5 w-36' />
                <Skeleton className='h-7 w-44' />
              </div>
              <Skeleton className='h-9 w-20 rounded-xl' />
            </div>

            <div className='flex gap-6 border-b border-ink/10 pb-2.5'>
              <Skeleton className='h-4 w-12' />
              <Skeleton className='h-4 w-16' />
              <Skeleton className='h-4 w-16' />
            </div>

            {/* Composer skeleton */}
            <div className='grid gap-4 rounded-[14px] border border-ink/12 bg-surface p-5'>
              <div className='flex items-start gap-3'>
                <Skeleton className='size-10 shrink-0 rounded-full' />
                <Skeleton className='h-14 flex-1 rounded-xl' />
              </div>
              <div className='flex items-center justify-between'>
                <div className='flex gap-2'>
                  <Skeleton className='h-8 w-16 rounded-lg' />
                  <Skeleton className='h-8 w-16 rounded-lg' />
                </div>
                <Skeleton className='h-9 w-20 rounded-xl' />
              </div>
            </div>

            {/* Post card skeletons */}
            {[0, 1].map(i => (
              <div key={i} className='grid gap-3.5 rounded-[14px] border border-ink/12 bg-surface p-5'>
                <div className='flex items-center gap-3'>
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
            ))}
          </div>

          {/* Opposite rail skeleton */}
          <div className='hidden content-start gap-3.5 xl:grid'>
            <div className='grid gap-3 rounded-[14px] border border-ink/12 bg-surface p-4'>
              <div className='flex items-center gap-3'>
                <Skeleton className='size-11 shrink-0 rounded-full' />
                <div className='grid flex-1 gap-1.5'>
                  <Skeleton className='h-4 w-24' />
                  <Skeleton className='h-3 w-20' />
                </div>
              </div>
              <Skeleton className='h-3.5 w-full' />
              <Skeleton className='h-14 w-full rounded-xl' />
            </div>

            <div className='grid gap-3 rounded-[14px] border border-ink/12 bg-surface p-4'>
              <Skeleton className='h-4 w-28' />
              {[0, 1, 2].map(i => (
                <div key={i} className='flex items-center justify-between py-1'>
                  <div className='grid gap-1.5'>
                    <Skeleton className='h-3.5 w-28' />
                    <Skeleton className='h-3 w-20' />
                  </div>
                  <Skeleton className='h-3.5 w-12' />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
