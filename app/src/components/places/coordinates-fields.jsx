import { LocationPicker } from '@/components/ui/location-picker'

// Point on a real map; the form keeps its { latitude, longitude } strings
export function CoordinatesFields({ idBase, value, onChange, onError, onAddress, height }) {
  const lat = Number(value.latitude)
  const lng = Number(value.longitude)
  const point = value.latitude !== '' && value.longitude !== '' && Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null

  return (
    <LocationPicker
      idBase={idBase}
      value={point}
      onChange={p => onChange(p ? { latitude: String(p.lat), longitude: String(p.lng) } : { latitude: '', longitude: '' })}
      onAddress={onAddress}
      onError={onError}
      height={height}
    />
  )
}
