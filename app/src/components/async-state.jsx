import { RefreshCw, WifiOff } from 'lucide-react'
import { Alert, Empty, Loader } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { errorMessage } from '@/lib/api/client'
import { cn } from '@/lib/utils'

// Placeholder rows while a list loads; aria-busy tells screen readers the region is updating
export function LoadingBlock({ label = 'جاري التحميل', rows = 3, className }) {
  return (
    <div role='status' aria-busy='true' aria-live='polite' className={cn('grid gap-3', className)}>
      <p className='flex items-center gap-2 text-[14px] text-[#595959]'>
        <Loader size='sm' className='text-[#174B4E]' label={label} />
        {label}
      </p>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} aria-hidden='true' className='h-24 animate-pulse rounded-2xl border border-[#172B2C]/8 bg-[#172B2C]/[0.04]' />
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
        <Button type='button' size='sm' variant='outline' onClick={onRetry} className='border-[#D93E39]/40 text-[#D93E39] hover:bg-[#D93E39]/8'>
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

// Full-screen wait used while a saved session is being restored
export function FullScreenLoader({ label = 'جاري التحميل' }) {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center gap-3 bg-white text-[#174B4E]' role='status' aria-live='polite'>
      <Loader size='xl' label={label} />
      <p className='text-[15px] text-[#595959]'>{label}</p>
    </div>
  )
}
