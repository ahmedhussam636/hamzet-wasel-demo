import { useEffect, useState } from 'react'
import { ImageCropper as ArkImageCropper, useImageCropper } from '@ark-ui/react/image-cropper'
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']

function ImageCropper({ className, children, ...props }) {
  return (
    <ArkImageCropper.Root
      data-slot='image-cropper'
      className={cn('relative w-full select-none', className)}
      {...props}
    >
      <ArkImageCropper.Viewport className='relative overflow-hidden rounded-xl bg-[#172B2C]'>
        {children}
      </ArkImageCropper.Viewport>
    </ArkImageCropper.Root>
  )
}

function ImageCropperRootProvider({ className, value, children, ...props }) {
  return (
    <ArkImageCropper.RootProvider
      data-slot='image-cropper'
      value={value}
      className={cn('relative w-full select-none', className)}
      {...props}
    >
      <ArkImageCropper.Viewport className='relative overflow-hidden rounded-xl bg-[#172B2C]'>
        {children}
      </ArkImageCropper.Viewport>
    </ArkImageCropper.RootProvider>
  )
}

function ImageCropperImage({ className, ...props }) {
  return (
    <ArkImageCropper.Image
      data-slot='image-cropper-image'
      className={cn('block max-h-[360px] w-full', className)}
      {...props}
    />
  )
}

function ImageCropperSelection({ className, axis = 'both', ...props }) {
  return (
    <ArkImageCropper.Selection
      data-slot='image-cropper-selection'
      className={cn(
        'border-2 border-white shadow-[0_0_0_9999px_rgba(23,43,44,0.58)] outline-none focus-visible:ring-2 focus-visible:ring-copper',
        'data-[shape=circle]:rounded-full',
        className,
      )}
      {...props}
    >
      {(axis === 'horizontal' || axis === 'both') && (
        <ArkImageCropper.Grid axis='horizontal' className='border-white/40' />
      )}
      {(axis === 'vertical' || axis === 'both') && (
        <ArkImageCropper.Grid axis='vertical' className='border-white/40' />
      )}
      {HANDLES.map(pos => (
        <ArkImageCropper.Handle
          key={pos}
          position={pos}
          className='size-3 rounded-full border-2 border-brand bg-surface'
        />
      ))}
    </ArkImageCropper.Selection>
  )
}

// Reusable Arabic modal cropper for profile avatars (circle) and post images (free/aspect)
function ImageCropDialog({
  file,
  open,
  onClose,
  onConfirm,
  title = 'قص وتعديل الصورة',
  description = 'اسحب الإطار أو كبّر الصورة لاختيار الجزء المناسب قبل الرفع',
  cropShape = 'rectangle',
  aspectRatio,
  maxSize = 1400,
}) {
  const [src, setSrc] = useState('')
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (!file || !open) {
      setSrc('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setSrc(url)
    setZoom(1)
    setRotation(0)
    return () => URL.revokeObjectURL(url)
  }, [file, open])

  const cropper = useImageCropper({
    cropShape,
    aspectRatio: cropShape === 'circle' ? 1 : aspectRatio,
    zoom,
    onZoomChange: details => setZoom(details.zoom),
    rotation,
    onRotationChange: details => setRotation(details.rotation),
    minZoom: 1,
    maxZoom: 3,
  })

  const handleConfirm = async () => {
    if (!file || exporting) return
    setExporting(true)
    try {
      const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
      const blob = await cropper.getCroppedImage({
        type: mime,
        quality: 0.9,
        maxSize: { width: maxSize, height: maxSize },
        output: 'blob',
      })
      if (blob instanceof Blob) {
        const ext = mime === 'image/png' ? 'png' : 'jpg'
        const baseName = (file.name || 'image').replace(/\.[^.]+$/, '')
        const croppedFile = new File([blob], `${baseName}-cropped.${ext}`, { type: mime })
        onConfirm?.(croppedFile)
      } else {
        onConfirm?.(file)
      }
    } catch {
      onConfirm?.(file)
    } finally {
      setExporting(false)
    }
  }

  return (
    <AlertDialog open={Boolean(open && src)} onOpenChange={next => { if (!next) onClose?.() }}>
      <AlertDialogPopup className='max-w-lg'>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>

        {src && (
          <div className='grid gap-3'>
            <ImageCropperRootProvider value={cropper}>
              <ImageCropperImage src={src} alt='معاينة قص الصورة' />
              <ImageCropperSelection />
            </ImageCropperRootProvider>

            <div className='flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sand px-3 py-2'>
              <div className='flex items-center gap-1.5'>
                <Button
                  type='button'
                  size='icon-sm'
                  variant='outline'
                  aria-label='تصغير'
                  disabled={zoom <= 1}
                  onClick={() => setZoom(z => Math.max(1, Number((z - 0.25).toFixed(2))))}
                >
                  <ZoomOut className='size-4' aria-hidden='true' />
                </Button>
                <span className='min-w-12 text-center text-[12px] font-medium text-ink tabular-nums' dir='ltr'>
                  {Math.round(zoom * 100)}%
                </span>
                <Button
                  type='button'
                  size='icon-sm'
                  variant='outline'
                  aria-label='تكبير'
                  disabled={zoom >= 3}
                  onClick={() => setZoom(z => Math.min(3, Number((z + 0.25).toFixed(2))))}
                >
                  <ZoomIn className='size-4' aria-hidden='true' />
                </Button>
              </div>

              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setRotation(r => (r + 90) % 360)}
              >
                <RotateCw className='size-3.5' aria-hidden='true' />
                <span>تدوير</span>
              </Button>
            </div>
          </div>
        )}

        <AlertDialogFooter>
          <Button type='button' variant='outline' disabled={exporting} onClick={onClose}>
            إلغاء
          </Button>
          <Button type='button' loading={exporting} onClick={handleConfirm}>
            اعتماد القص
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  )
}

export {
  ImageCropper,
  ImageCropperRootProvider,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropDialog,
  useImageCropper,
}
