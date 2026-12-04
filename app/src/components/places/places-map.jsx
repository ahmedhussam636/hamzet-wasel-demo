import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { LocateFixed, RotateCcw } from 'lucide-react'
import { useToast } from '@/components/toast'
import { locate } from './utils'

// Mansoura, Egypt default center & bounds
const MANSOURA_CENTER = [31.0419, 31.3556]
const MANSOURA_ZOOM = 14
const MANSOURA_BOUNDS = [
  [30.98, 31.30],
  [31.12, 31.46],
]

function isInMansoura(lat, lng) {
  return lat >= MANSOURA_BOUNDS[0][0] && lat <= MANSOURA_BOUNDS[1][0] && lng >= MANSOURA_BOUNDS[0][1] && lng <= MANSOURA_BOUNDS[1][1]
}

function validCoord(lat, lng) {
  const la = Number(lat)
  const ln = Number(lng)
  return Number.isFinite(la) && Number.isFinite(ln) && la >= -90 && la <= 90 && ln >= -180 && ln <= 180 && !(la === 0 && ln === 0)
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function placeIcon(selected = false) {
  const size = selected ? 32 : 26
  const ring = selected ? '0 0 0 4px rgba(225,74,34,0.35)' : '0 2px 6px rgba(23,43,44,0.28)'
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
    html: `<span style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:#174B4E;border:2.5px solid #fff;box-shadow:${ring};color:#fff;font-size:12px;font-weight:600;">♿</span>`,
  })
}

function obstacleIcon() {
  return L.divIcon({
    className: '',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
    html: '<span style="display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:9999px;background:#E14A22;border:2px solid #fff;box-shadow:0 2px 6px rgba(23,43,44,0.28);color:#fff;font-size:13px;font-weight:700;">!</span>',
  })
}

function userIcon() {
  return L.divIcon({
    className: '',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    html: '<span style="display:block;width:18px;height:18px;border-radius:9999px;background:#237272;border:3px solid #fff;box-shadow:0 0 0 4px rgba(35,114,114,0.25);"></span>',
  })
}

export function PlacesMap({ places = [], obstacles = [], facilityName, selectedId = '', onSelectPlace }) {
  const { toast } = useToast()
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)
  const markersRef = useRef(new Map())
  const userMarkerRef = useRef(null)
  const [locating, setLocating] = useState(false)

  const mappedPlaces = places.filter(p => validCoord(p.latitude, p.longitude))
  const mappedObstacles = obstacles.filter(o => validCoord(o.latitude, o.longitude))

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined
    const map = L.map(containerRef.current, {
      center: MANSOURA_CENTER,
      zoom: MANSOURA_ZOOM,
      minZoom: 6,
      zoomControl: true,
      scrollWheelZoom: false,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map)

    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  // Render place and obstacle markers whenever data or selection changes
  useEffect(() => {
    const map = mapRef.current
    const layer = layerRef.current
    if (!map || !layer) return

    layer.clearLayers()
    markersRef.current.clear()
    const bounds = []

    mappedPlaces.forEach(p => {
      const lat = Number(p.latitude)
      const lng = Number(p.longitude)
      bounds.push([lat, lng])

      const facList = (p.facilities || [])
        .slice(0, 3)
        .map(f => escapeHtml(facilityName ? facilityName(f.type) : f.type))
        .join(' · ')

      const gmaps = `https://www.google.com/maps?q=${lat},${lng}`
      const popupHtml = `
        <div dir="rtl" style="font-family:'IBM Plex Sans Arabic',sans-serif;min-width:190px;text-align:right;line-height:1.5;">
          <div style="font-weight:600;font-size:14px;color:var(--hw-ink);">${escapeHtml(p.name)}</div>
          ${p.address ? `<div style="font-size:12px;color:var(--hw-ink-muted);margin-top:2px;">${escapeHtml(p.address)}</div>` : ''}
          ${facList ? `<div style="font-size:12px;color:var(--hw-brand);margin-top:6px;">${facList}</div>` : ''}
          <a href="${gmaps}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:8px;font-size:12px;font-weight:600;color:var(--hw-clay);text-decoration:underline;">فتح الاتجاهات في خرائط جوجل</a>
        </div>
      `

      const marker = L.marker([lat, lng], { icon: placeIcon(p.id === selectedId) })
        .bindPopup(popupHtml)
        .addTo(layer)

      marker.on('click', () => onSelectPlace?.(p.id))
      markersRef.current.set(p.id, marker)
    })

    mappedObstacles.forEach(o => {
      const lat = Number(o.latitude)
      const lng = Number(o.longitude)
      bounds.push([lat, lng])
      const popupHtml = `
        <div dir="rtl" style="font-family:'IBM Plex Sans Arabic',sans-serif;min-width:170px;text-align:right;line-height:1.5;">
          <div style="font-weight:600;font-size:13px;color:var(--hw-clay);">عائق في الطريق</div>
          <div style="font-size:12px;color:var(--hw-ink);margin-top:3px;">${escapeHtml(o.description || 'عائق مُبلّغ عنه')}</div>
        </div>
      `
      L.marker([lat, lng], { icon: obstacleIcon() }).bindPopup(popupHtml).addTo(layer)
    })

    const mansouraPts = bounds.filter(([la, ln]) => isInMansoura(la, ln))
    if (mansouraPts.length > 0 && !selectedId) {
      map.fitBounds(mansouraPts, { padding: [36, 36], maxZoom: 16 })
    } else if (!selectedId) {
      map.setView(MANSOURA_CENTER, MANSOURA_ZOOM)
    }
  }, [mappedPlaces, mappedObstacles, selectedId, facilityName, onSelectPlace])

  // Smoothly fly to selected place
  useEffect(() => {
    const map = mapRef.current
    if (!map || !selectedId) return
    const marker = markersRef.current.get(selectedId)
    if (!marker) return
    const ll = marker.getLatLng()
    map.flyTo(ll, 17, { duration: 0.6 })
    marker.openPopup()
  }, [selectedId])

  const handleLocateMe = async () => {
    if (locating || !mapRef.current) return
    setLocating(true)
    try {
      const coords = await locate()
      const lat = Number(coords.latitude)
      const lng = Number(coords.longitude)
      if (userMarkerRef.current) userMarkerRef.current.remove()
      userMarkerRef.current = L.marker([lat, lng], { icon: userIcon() })
        .bindPopup('<div dir="rtl" style="font-family:\'IBM Plex Sans Arabic\',sans-serif;font-size:13px;font-weight:600;">موقعك الحالي</div>')
        .addTo(mapRef.current)
      mapRef.current.flyTo([lat, lng], 16, { duration: 0.7 })
      userMarkerRef.current.openPopup()
      toast('تم تحديد موقعك الحالي على الخريطة', 'info', { id: 'map-locate' })
    } catch (err) {
      toast(err?.message || 'تعذر تحديد موقعك الحالي', 'error')
    } finally {
      setLocating(false)
    }
  }

  const handleResetView = () => {
    const map = mapRef.current
    if (!map) return
    onSelectPlace?.('')
    const pts = [...mappedPlaces, ...mappedObstacles]
      .map(x => [Number(x.latitude), Number(x.longitude)])
      .filter(([la, ln]) => isInMansoura(la, ln))
    if (pts.length > 0) map.fitBounds(pts, { padding: [36, 36], maxZoom: 16 })
    else map.setView(MANSOURA_CENTER, MANSOURA_ZOOM)
  }

  return (
    <section
      className='overflow-hidden rounded-[14px] border border-ink/12 bg-surface shadow-[0_1px_3px_rgba(23,43,44,0.04)]'
      aria-label='خريطة الأماكن المهيأة والعوائق'
    >
      {/* Toolbar + Legend */}
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-4 py-3'>
        <div className='flex flex-wrap items-center gap-4 text-[13px] text-ink'>
          <span className='inline-flex items-center gap-1.5'>
            <span className='size-2.5 rounded-full bg-brand-solid' aria-hidden='true' />
            <span>أماكن مهيأة ({mappedPlaces.length})</span>
          </span>
          <span className='inline-flex items-center gap-1.5'>
            <span className='size-2.5 rounded-full bg-copper-solid' aria-hidden='true' />
            <span>عوائق حالية ({mappedObstacles.length})</span>
          </span>
        </div>

        <div className='flex items-center gap-2'>
          <button
            type='button'
            onClick={handleLocateMe}
            disabled={locating}
            className='inline-flex h-8 items-center gap-1.5 rounded-lg border border-ink/14 bg-surface px-2.5 text-[12px] font-medium text-brand transition-colors hover:bg-mint/60 disabled:opacity-60'
          >
            <LocateFixed className='size-3.5' aria-hidden='true' />
            <span>{locating ? 'جارٍ التحديد…' : 'موقعي الحالي'}</span>
          </button>
          <button
            type='button'
            onClick={handleResetView}
            aria-label='إعادة توسيط الخريطة'
            className='inline-flex h-8 items-center gap-1 rounded-lg border border-ink/14 bg-surface px-2.5 text-[12px] font-medium text-ink-muted transition-colors hover:bg-sand hover:text-ink'
          >
            <RotateCcw className='size-3.5' aria-hidden='true' />
            <span>المنصورة</span>
          </button>
        </div>
      </div>

      {/* Interactive Leaflet Map Canvas */}
      <div ref={containerRef} className='relative z-0 h-[340px] w-full sm:h-[380px]' />
    </section>
  )
}
