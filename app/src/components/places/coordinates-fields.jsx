import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { locate } from './utils'

// Latitude / longitude inputs with a "use my location" button (geolocation only on press)
export function CoordinatesFields({ idBase, value, onChange, onError }) {
  const [locating, setLocating] = useState(false)
  const fillFromDevice = async () => {
    setLocating(true)
    try {
      onChange(await locate())
    } catch (err) {
      onError?.(err.message)
    } finally {
      setLocating(false)
    }
  }
  return (
    <div className='grid gap-2'>
      <div className='grid grid-cols-2 gap-2'>
        <input id={`${idBase}-lat`} dir='ltr' inputMode='decimal' value={value.latitude} onChange={e => onChange({ ...value, latitude: e.target.value })} placeholder='خط العرض' aria-label='خط العرض' className={cn(fieldClass, 'text-end')} />
        <input id={`${idBase}-lng`} dir='ltr' inputMode='decimal' value={value.longitude} onChange={e => onChange({ ...value, longitude: e.target.value })} placeholder='خط الطول' aria-label='خط الطول' className={cn(fieldClass, 'text-end')} />
      </div>
      <Button type='button' variant='outline' disabled={locating} onClick={fillFromDevice} className='justify-self-start'>
        <MapPin className='size-4' aria-hidden='true' />
        {locating ? 'جارٍ تحديد الموقع…' : 'استخدام موقعي الحالي'}
      </Button>
    </div>
  )
}
