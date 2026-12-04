import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Crosshair, LocateFixed, MapPin, Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

// Mansoura, like the places map: most of the platform's users and places are there
const DEFAULT_CENTER = { lat: 31.0419, lng: 31.3556 }
const NOMINATIM = 'https://nominatim.openstreetmap.org'

const isPoint = v => v && Number.isFinite(Number(v.lat)) && Number.isFinite(Number(v.lng))
const round = n => Math.round(n * 1e6) / 1e6

function pinIcon() {
  return L.divIcon({
    className: '',
    iconSize: [34, 42],
    iconAnchor: [17, 40],
    html: `<span style="position:relative;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:var(--hw-copper-solid);border:2.5px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,0.3);">
      <span style="display:block;width:10px;height:10px;border-radius:9999px;background:#fff;transform:rotate(45deg);"></span>
    </span>`,
  })
}

// Browser geolocation with Arabic errors; falls back from GPS to network location
function geolocate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('المتصفح لا يدعم تحديد الموقع الجغرافي'))
    const ok = pos => resolve({ lat: round(pos.coords.latitude), lng: round(pos.coords.longitude) })
    const fail = err => {
      if (err?.code === 1) return reject(new Error('تم رفض إذن الموقع. فعّل إذن الموقع من إعدادات المتصفح ثم أعد المحاولة'))
      if (err?.code === 3) return reject(new Error('انتهت مهلة تحديد الموقع. تأكد من تفعيل خدمة الموقع على جهازك'))
      return reject(new Error('تعذر تحديد موقعك تلقائياً. حدده بالنقر على الخريطة'))
    }
    navigator.geolocation.getCurrentPosition(ok, err => {
      if (err?.code === 1) return fail(err)
      navigator.geolocation.getCurrentPosition(ok, fail, { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 })
    }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 })
  })
}

async function reverseGeocode(point, signal) {
  const res = await fetch(`${NOMINATIM}/reverse?format=jsonv2&accept-language=ar&zoom=17&lat=${point.lat}&lon=${point.lng}`, { signal })
  if (!res.ok) return ''
  const data = await res.json()
  return data?.display_name || ''
}

/**
 * A real map (OpenStreetMap via Leaflet) for picking one point.
 *
 * value       {lat, lng} | null      controlled pin position
 * onChange    ({lat, lng} | null)    called on click, drag, search, "my location", manual edit or clear
 * onAddress   (string)               optional: receives the reverse-geocoded address of the new pin
 * onError     (string)               optional: geolocation / search errors (otherwise shown inline)
 * radiusKm    number                 optional: draws a coverage circle around the pin
 * height      number                 map height in px (default 260)
 * search      boolean                show the place search box (default true)
 * label       string                 accessible name of the map
 * caption     ReactNode              optional text shown over the bottom of the map
 * advanced    boolean                show collapsible manual latitude/longitude inputs (default true)
 * idBase      string                 id prefix for the inputs
 * clearable   boolean                show the "remove pin" button (default true)
 */
export function LocationPicker({
  value,
  onChange,
  onAddress,
  onError,
  radiusKm,
  height = 260,
  search = true,
  label = 'خريطة لتحديد الموقع',
  caption,
  advanced = true,
  idBase,
  clearable = true,
  className,
}) {
  const autoId = useId()
  const base = idBase || `loc${autoId.replace(/:/g, '')}`
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const circleRef = useRef(null)
  const emitRef = useRef(null)
  const reverseAbort = useRef(null)
  const [locating, setLocating] = useState(false)
  const [message, setMessage] = useState('')
  const point = isPoint(value) ? { lat: Number(value.lat), lng: Number(value.lng) } : null

  const report = text => {
    if (onError) onError(text)
    else setMessage(text)
  }

  // Every pin change made inside the picker goes through here (and asks for the address once)
  const emit = (next, { fly = false } = {}) => {
    setMessage('')
    onChange?.(next ? { lat: round(next.lat), lng: round(next.lng) } : null)
    const map = mapRef.current
    if (next && map && fly) map.flyTo([next.lat, next.lng], Math.max(map.getZoom(), 16), { duration: 0.6 })
    if (next && onAddress) {
      reverseAbort.current?.abort()
      const ctrl = new AbortController()
      reverseAbort.current = ctrl
      reverseGeocode(next, ctrl.signal).then(addr => { if (addr) onAddress(addr) }).catch(() => {})
    }
  }
  useLayoutEffect(() => { emitRef.current = emit })

  // Create the map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined
    const start = point || DEFAULT_CENTER
    const map = L.map(containerRef.current, {
      center: [start.lat, start.lng],
      zoom: point ? 16 : 13,
      minZoom: 5,
      scrollWheelZoom: false,
      keyboard: true,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)
    map.attributionControl.setPrefix(false)
    map.on('click', e => emitRef.current?.({ lat: e.latlng.lat, lng: e.latlng.lng }))
    mapRef.current = map
    // The container may be laid out after mount (steps, tabs, dialogs)
    const ro = new ResizeObserver(() => map.invalidateSize())
    ro.observe(containerRef.current)
    return () => {
      ro.disconnect()
      reverseAbort.current?.abort()
      map.remove()
      mapRef.current = null
      markerRef.current = null
      circleRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep marker and circle in step with the value
  const lat = point?.lat
  const lng = point?.lng
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (lat == null) {
      markerRef.current?.remove(); markerRef.current = null
      circleRef.current?.remove(); circleRef.current = null
      return
    }
    if (!markerRef.current) {
      const marker = L.marker([lat, lng], { icon: pinIcon(), draggable: true, keyboard: true, title: 'موقع الدبوس، اسحبه لتعديله', alt: 'الدبوس' })
      marker.on('dragend', () => { const p = marker.getLatLng(); emitRef.current?.({ lat: p.lat, lng: p.lng }) })
      marker.addTo(map)
      markerRef.current = marker
      if (!map.getBounds().contains([lat, lng])) map.setView([lat, lng], Math.max(map.getZoom(), 15))
    } else {
      markerRef.current.setLatLng([lat, lng])
      if (!map.getBounds().pad(-0.1).contains([lat, lng])) map.panTo([lat, lng])
    }
    if (radiusKm > 0) {
      const color = getComputedStyle(document.documentElement).getPropertyValue('--hw-brand').trim() || '#174B4E'
      if (!circleRef.current) {
        circleRef.current = L.circle([lat, lng], { radius: radiusKm * 1000, color, weight: 1.5, fillColor: color, fillOpacity: 0.12, interactive: false }).addTo(map)
      } else {
        circleRef.current.setLatLng([lat, lng]).setRadius(radiusKm * 1000)
      }
    } else {
      circleRef.current?.remove(); circleRef.current = null
    }
  }, [lat, lng, radiusKm])

  // Zoom out enough to show the whole coverage circle when the radius changes
  useEffect(() => {
    const map = mapRef.current
    if (map && circleRef.current) map.fitBounds(circleRef.current.getBounds(), { padding: [16, 16], maxZoom: 16 })
  }, [radiusKm])

  const useMyLocation = async () => {
    setLocating(true)
    try {
      emit(await geolocate(), { fly: true })
    } catch (err) {
      report(err.message)
    } finally {
      setLocating(false)
    }
  }

  const pinAtCenter = () => {
    const c = mapRef.current?.getCenter()
    if (c) emit({ lat: c.lat, lng: c.lng })
  }

  return (
    <div className={cn('grid gap-2', className)}>
      {search && <PlaceSearch idBase={base} onPick={(p, name) => { emit(p, { fly: true }); if (name && onAddress) onAddress(name) }} onError={report} />}

      <div className='relative overflow-hidden rounded-xl border border-ink/14 bg-sky'>
        <div
          ref={containerRef}
          role='application'
          aria-label={`${label}. انقر لوضع الدبوس، واستخدم الأسهم لتحريك الخريطة`}
          style={{ height }}
          className='z-0 w-full outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-brand/40 [&_.leaflet-control-attribution]:text-[10px]'
        />
        {caption && (
          <span className='pointer-events-none absolute bottom-2 start-2 z-[400] max-w-[calc(100%-1rem)] truncate rounded-lg bg-surface/95 px-2.5 py-1 text-[12px] font-medium text-ink shadow-xs'>
            {caption}
          </span>
        )}
      </div>

      <div className='flex flex-wrap items-center gap-2'>
        <Button type='button' variant='outline' size='sm' loading={locating} onClick={useMyLocation}>
          {!locating && <LocateFixed className='size-4' aria-hidden='true' />}
          {locating ? 'جارٍ تحديد الموقع…' : 'استخدام موقعي الحالي'}
        </Button>
        <Button type='button' variant='ghost' size='sm' onClick={pinAtCenter}>
          <Crosshair className='size-4' aria-hidden='true' />
          تثبيت الدبوس في منتصف الخريطة
        </Button>
        {point && (
          <span className='ms-auto inline-flex items-center gap-1.5 text-[12px] text-ink-muted'>
            <MapPin className='size-3.5 text-copper' aria-hidden='true' />
            <bdi dir='ltr' className='tabular-nums'>{point.lat.toFixed(5)}, {point.lng.toFixed(5)}</bdi>
            {clearable && <button
              type='button'
              onClick={() => emit(null)}
              aria-label='إزالة الدبوس'
              className='rounded-md p-0.5 text-ink-muted hover:bg-ink/6 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40'
            >
              <X className='size-3.5' aria-hidden='true' />
            </button>}
          </span>
        )}
      </div>

      {message && <p role='alert' className='text-[13px] text-danger'>{message}</p>}

      {advanced && <ManualCoordinates key={point ? `${point.lat},${point.lng}` : 'none'} idBase={base} point={point} onCommit={p => emit(p, { fly: true })} />}

      <span className='sr-only' aria-live='polite'>
        {point ? `تم تحديد الموقع: خط العرض ${point.lat.toFixed(5)}، خط الطول ${point.lng.toFixed(5)}` : ''}
      </span>
    </div>
  )
}

// Place search on Nominatim (debounced, Egypt only, Arabic names)
function PlaceSearch({ idBase, onPick, onError }) {
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = `${idBase}-results`

  useEffect(() => {
    const term = q.trim()
    if (term.length < 3) return undefined
    const ctrl = new AbortController()
    const t = window.setTimeout(async () => {
      setLoading(true)
      try {
        const res = await fetch(`${NOMINATIM}/search?format=jsonv2&accept-language=ar&countrycodes=eg&limit=6&q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        const data = res.ok ? await res.json() : []
        setResults(Array.isArray(data) ? data : [])
        setActive(-1)
        setOpen(true)
      } catch (err) {
        if (err.name !== 'AbortError') onError?.('تعذر البحث عن المكان الآن، حدده على الخريطة مباشرة')
      } finally {
        if (!ctrl.signal.aborted) setLoading(false)
      }
    }, 500)
    return () => { ctrl.abort(); window.clearTimeout(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  const choose = r => {
    onPick({ lat: Number(r.lat), lng: Number(r.lon) }, r.display_name)
    setQ(r.display_name)
    setOpen(false)
  }

  const onKeyDown = e => {
    if (!open || !results.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(i => (i + 1) % results.length) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(i => (i <= 0 ? results.length - 1 : i - 1)) }
    else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); choose(results[active]) }
    else if (e.key === 'Escape') setOpen(false)
  }

  const showList = open && q.trim().length >= 3 && !loading

  return (
    <div className='relative'>
      <label htmlFor={`${idBase}-search`} className='sr-only'>ابحث عن مكان</label>
      <Search className='pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted' aria-hidden='true' />
      <input
        id={`${idBase}-search`}
        type='search'
        role='combobox'
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete='list'
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete='off'
        value={q}
        onChange={e => { setQ(e.target.value); setOpen(true); if (e.target.value.trim().length < 3) { setResults([]); setLoading(false) } }}
        onKeyDown={onKeyDown}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        placeholder='ابحث عن شارع أو منطقة أو معلم'
        className='h-11 w-full rounded-lg border border-ink/20 bg-surface ps-9 pe-9 text-[15px] text-ink outline-none transition-[border-color,box-shadow] placeholder:text-ink-muted focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20'
      />
      {loading && <Spinner className='absolute end-3 top-1/2 size-4 -translate-y-1/2 text-brand' aria-hidden='true' />}
      {showList && (
        <ul id={listId} role='listbox' aria-label='نتائج البحث' className='absolute inset-x-0 top-full z-[500] mt-1 max-h-64 overflow-auto rounded-xl border border-ink/12 bg-surface-raised p-1 shadow-lg'>
          {results.length === 0 ? (
            <li className='px-3 py-2.5 text-[13px] text-ink-muted'>لا توجد نتائج مطابقة</li>
          ) : results.map((r, i) => (
            <li
              key={r.place_id}
              id={`${listId}-${i}`}
              role='option'
              aria-selected={i === active}
              onMouseDown={e => { e.preventDefault(); choose(r) }}
              className={cn('cursor-pointer rounded-lg px-3 py-2 text-[13px] leading-[1.5] text-ink', i === active ? 'bg-mint' : 'hover:bg-sand')}
            >
              {r.display_name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// Collapsed fallback: type the coordinates by hand
function ManualCoordinates({ idBase, point, onCommit }) {
  const [lat, setLat] = useState(point ? String(point.lat) : '')
  const [lng, setLng] = useState(point ? String(point.lng) : '')
  const [err, setErr] = useState('')

  const toNum = v => Number(String(v).trim().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace('٫', '.'))
  const apply = () => {
    const a = toNum(lat)
    const b = toNum(lng)
    if (!lat.trim() || !lng.trim() || !Number.isFinite(a) || !Number.isFinite(b)) return setErr('أدخل خط العرض وخط الطول أرقاماً')
    if (a < -90 || a > 90) return setErr('خط العرض يجب أن يكون بين -90 و 90')
    if (b < -180 || b > 180) return setErr('خط الطول يجب أن يكون بين -180 و 180')
    setErr('')
    onCommit({ lat: a, lng: b })
  }
  const inputClass = 'h-10 w-full rounded-lg border border-ink/20 bg-surface px-3 text-end text-[14px] text-ink outline-none focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/20'

  return (
    <details className='group rounded-lg text-[13px]'>
      <summary className='w-fit cursor-pointer rounded-md text-ink-muted underline-offset-4 hover:text-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40'>
        إدخال الإحداثيات يدوياً
      </summary>
      <div className='mt-2 grid grid-cols-[1fr_1fr_auto] items-end gap-2'>
        <label className='grid gap-1 text-ink-muted' htmlFor={`${idBase}-lat`}>
          خط العرض
          <input id={`${idBase}-lat`} dir='ltr' inputMode='decimal' value={lat} onChange={e => setLat(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply() } }} className={inputClass} />
        </label>
        <label className='grid gap-1 text-ink-muted' htmlFor={`${idBase}-lng`}>
          خط الطول
          <input id={`${idBase}-lng`} dir='ltr' inputMode='decimal' value={lng} onChange={e => setLng(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); apply() } }} className={inputClass} />
        </label>
        <Button type='button' variant='outline' size='sm' onClick={apply} className='h-10'>تطبيق</Button>
      </div>
      {err && <p role='alert' className='mt-1.5 text-danger'>{err}</p>}
    </details>
  )
}
