import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { FileVideo, Image as ImageIcon, UploadCloud, X } from 'lucide-react'
import { cn } from '@/lib/utils'

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function FileDropzone({
  file = null,
  onFile,
  onClear,
  accept,
  label = 'اسحب الملف هنا أو اضغط للاختيار',
  hint,
  disabled = false,
  className,
}) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const isImage = file?.type?.startsWith('image/')
  const previewUrl = useMemo(() => (file && isImage ? URL.createObjectURL(file) : ''), [file, isImage])

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  const handleFiles = fileList => {
    const picked = fileList?.[0] || null
    if (picked) onFile?.(picked)
  }

  const onDrop = e => {
    e.preventDefault()
    setDragging(false)
    if (disabled) return
    handleFiles(e.dataTransfer?.files)
  }

  if (file) {
    return (
      <div
        data-slot='file-dropzone-preview'
        className={cn(
          'flex items-center gap-3 rounded-xl border border-ink/14 bg-sand/70 p-2.5',
          className,
        )}
      >
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={file.name}
            className='size-12 shrink-0 rounded-lg border border-ink/10 object-cover'
          />
        ) : (
          <span className='flex size-12 shrink-0 items-center justify-center rounded-lg bg-mint text-brand'>
            {file.type?.startsWith('video/')
              ? <FileVideo className='size-5' aria-hidden='true' />
              : <ImageIcon className='size-5' aria-hidden='true' />}
          </span>
        )}
        <div className='min-w-0 flex-1'>
          <p className='truncate text-[13px] font-medium text-ink'>{file.name}</p>
          <p className='text-[12px] text-ink-muted tabular-nums' dir='ltr'>{formatBytes(file.size)}</p>
        </div>
        <button
          type='button'
          disabled={disabled}
          onClick={onClear}
          aria-label='إزالة الملف'
          className='flex size-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-ink/10 hover:text-ink disabled:opacity-50'
        >
          <X className='size-4' aria-hidden='true' />
        </button>
      </div>
    )
  }

  return (
    <div
      data-slot='file-dropzone'
      data-dragging={dragging || undefined}
      onDragOver={e => { e.preventDefault(); if (!disabled) setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      onClick={() => { if (!disabled) inputRef.current?.click() }}
      onKeyDown={e => { if (!disabled && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); inputRef.current?.click() } }}
      role='button'
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled || undefined}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-5 text-center transition-colors outline-none',
        'focus-visible:ring-3 focus-visible:ring-brand/30',
        dragging
          ? 'border-brand bg-mint/55'
          : 'border-ink/20 bg-sand/50 hover:border-brand/50 hover:bg-sand',
        disabled && 'pointer-events-none opacity-50',
        className,
      )}
    >
      <span className='flex size-9 items-center justify-center rounded-full bg-surface text-brand shadow-xs'>
        <UploadCloud className='size-4' strokeWidth={1.75} aria-hidden='true' />
      </span>
      <p className='text-[13px] font-medium text-ink'>{label}</p>
      {hint && <p className='text-[12px] text-ink-muted'>{hint}</p>}
      <input
        id={inputId}
        ref={inputRef}
        type='file'
        accept={accept}
        disabled={disabled}
        className='sr-only'
        onChange={e => {
          handleFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}

export { FileDropzone }
