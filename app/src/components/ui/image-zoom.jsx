import Zoom from 'react-medium-image-zoom'
import 'react-medium-image-zoom/dist/styles.css'
import { cn } from '@/lib/utils'

function ImageZoom({
  children,
  rmiz,
  zoomInProps,
  className,
  src,
  alt = '',
  width,
  height,
  ...imgProps
}) {
  return (
    <Zoom
      zoomMargin={20}
      a11yNameButtonZoom='تكبير الصورة'
      a11yNameButtonUnzoom='تصغير الصورة'
      zoomImg={zoomInProps}
      {...rmiz}
    >
      {children || (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          className={cn('block', className)}
          {...imgProps}
        />
      )}
    </Zoom>
  )
}

export { ImageZoom }
