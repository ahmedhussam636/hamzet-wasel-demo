import { useMemo } from 'react'
import { DatePicker as ArcDatePicker } from '@/components/arc/date-picker/date-picker'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

// App-facing wrappers around the uiarc DatePicker. Callers keep working with
// "YYYY-MM-DD" strings (and "YYYY-MM-DDTHH:mm" for DateTimePicker), the formats the
// API and the old native inputs used; the arc component works with Date objects.

const LOCALE = 'ar-EG-u-nu-latn'
const FORMAT = { day: 'numeric', month: 'long', year: 'numeric' }

function parseIsoDay(value) {
  if (!value) return undefined
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return undefined
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

function toIsoDay(date) {
  if (!date) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function DatePicker({
  id,
  value = '',
  onChange,
  placeholder = 'اختر التاريخ',
  className,
  disabled = false,
  min,
  max,
  invalid = false,
  label,
  description,
  isDateDisabled,
  'aria-describedby': describedBy,
}) {
  const date = useMemo(() => parseIsoDay(value), [value])
  const minDate = useMemo(() => parseIsoDay(min), [min])
  const maxDate = useMemo(() => parseIsoDay(max), [max])

  return (
    <ArcDatePicker
      id={id}
      label={label}
      description={description}
      value={date}
      onChange={d => onChange?.(toIsoDay(d))}
      placeholder={placeholder}
      minDate={minDate}
      maxDate={maxDate}
      disabledDates={isDateDisabled}
      locale={LOCALE}
      format={FORMAT}
      showToday
      disabled={disabled}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      // The form labels it from outside (htmlFor targets the trigger id), so drop arc's empty label
      className={cn(
        'w-full [&>label:empty]:hidden',
        invalid && '[&_button[aria-haspopup]]:border-danger',
        className,
      )}
    />
  )
}

// Date (arc DatePicker) + time for one "YYYY-MM-DDTHH:mm" value,
// the format <input type="datetime-local"> produced, so callers keep their parsing.
export function DateTimePicker({ id, value = '', onChange, min, invalid = false, disabled = false, 'aria-describedby': describedBy, datePlaceholder = 'اختر اليوم', defaultTime = '10:00' }) {
  const [day = '', time = ''] = String(value || '').split('T')
  const emit = (nextDay, nextTime) => {
    if (!nextDay) return onChange?.('')
    onChange?.(`${nextDay}T${(nextTime || defaultTime).slice(0, 5)}`)
  }
  return (
    <div className='grid grid-cols-[minmax(0,1fr)_minmax(0,112px)] items-start gap-2'>
      <DatePicker
        id={id}
        value={day}
        min={min ? String(min).slice(0, 10) : undefined}
        onChange={d => emit(d, time)}
        invalid={invalid}
        disabled={disabled}
        aria-describedby={describedBy}
        placeholder={datePlaceholder}
      />
      <Input
        nativeInput
        type='time'
        dir='ltr'
        aria-label='الساعة'
        value={time.slice(0, 5)}
        disabled={disabled || !day}
        aria-invalid={invalid || undefined}
        onChange={e => emit(day, e.target.value)}
        className='text-center tabular-nums'
      />
    </div>
  )
}
