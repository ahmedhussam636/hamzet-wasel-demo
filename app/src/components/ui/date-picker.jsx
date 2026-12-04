import { useMemo, useState } from 'react'
import { CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Popover, PopoverPopup, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['سبت', 'أحد', 'إثن', 'ثلا', 'أرب', 'خمي', 'جمع']

const MONTH_FORMATTER = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  month: 'long',
  year: 'numeric',
})

const DISPLAY_FORMATTER = new Intl.DateTimeFormat('ar-EG-u-nu-latn', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

function parseIsoDay(value) {
  if (!value) return null
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value
  const m = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

function toIsoDay(date) {
  if (!date) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function isSameDay(a, b) {
  return (
    a &&
    b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

// Close-on-select RTL DatePicker powered by Base UI Popover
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
  'aria-describedby': describedBy,
}) {
  const minDay = useMemo(() => parseIsoDay(min), [min])
  const maxDay = useMemo(() => parseIsoDay(max), [max])
  const outOfRange = date => (minDay && date < minDay) || (maxDay && date > maxDay)
  const selected = useMemo(() => parseIsoDay(value), [value])
  const [open, setOpen] = useState(false)
  const [viewDate, setViewDate] = useState(() => selected || new Date())

  const [today] = useState(() => new Date())

  const days = useMemo(() => {
    const year = viewDate.getFullYear()
    const month = viewDate.getMonth()
    const firstOfMonth = new Date(year, month, 1)
    // Shift so Saturday = 0 (standard Arabic week start)
    const startOffset = (firstOfMonth.getDay() + 1) % 7
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const cells = []
    for (let i = 0; i < startOffset; i += 1) cells.push(null)
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d))
    return cells
  }, [viewDate])

  const handleOpenChange = next => {
    setOpen(next)
    if (next) setViewDate(selected || new Date())
  }

  const selectDate = date => {
    onChange?.(toIsoDay(date))
    setOpen(false)
  }

  const clearDate = e => {
    e.stopPropagation()
    onChange?.('')
    setOpen(false)
  }

  const prevMonth = () => setViewDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))
  const nextMonth = () => setViewDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        id={id}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={cn(
          'inline-flex h-11 w-full items-center justify-between gap-2 rounded-lg border border-[#172B2C]/20 bg-white px-3.5 text-start text-[15px] shadow-xs/5 transition-[border-color,box-shadow] outline-none',
          'hover:border-[#172B2C]/32 focus-visible:border-[#174B4E] focus-visible:ring-3 focus-visible:ring-[#174B4E]/15',
          'data-[popup-open]:border-[#174B4E]',
          'aria-invalid:border-[#D93E39] aria-invalid:focus-visible:ring-[#D93E39]/18',
          'disabled:cursor-not-allowed disabled:bg-[#FAF6F2] disabled:opacity-70',
          selected ? 'text-[#172B2C]' : 'text-[#595959]',
          className,
        )}
      >
        <span className='flex min-w-0 items-center gap-2 truncate'>
          <CalendarIcon className='size-4 shrink-0 text-[#174B4E]' aria-hidden='true' />
          <span className='truncate'>{selected ? DISPLAY_FORMATTER.format(selected) : placeholder}</span>
        </span>
        {selected && (
          <span
            role='button'
            tabIndex={0}
            aria-label='مسح التاريخ'
            onClick={clearDate}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') clearDate(e) }}
            className='inline-flex size-5 shrink-0 items-center justify-center rounded-full text-[#595959] hover:bg-[#172B2C]/10 hover:text-[#172B2C]'
          >
            <X className='size-3.5' aria-hidden='true' />
          </span>
        )}
      </PopoverTrigger>

      <PopoverPopup className='w-[280px] p-3'>
        {/* Month navigation */}
        <div className='mb-3 flex items-center justify-between'>
          <button
            type='button'
            onClick={prevMonth}
            aria-label='الشهر السابق'
            className='inline-flex size-8 items-center justify-center rounded-lg text-[#172B2C] transition-colors hover:bg-[#FAF6F2]'
          >
            <ChevronRight className='size-4' aria-hidden='true' />
          </button>
          <span className='text-[14px] font-semibold text-[#172B2C]'>
            {MONTH_FORMATTER.format(viewDate)}
          </span>
          <button
            type='button'
            onClick={nextMonth}
            aria-label='الشهر التالي'
            className='inline-flex size-8 items-center justify-center rounded-lg text-[#172B2C] transition-colors hover:bg-[#FAF6F2]'
          >
            <ChevronLeft className='size-4' aria-hidden='true' />
          </button>
        </div>

        {/* Weekday header */}
        <div className='mb-1 grid grid-cols-7 text-center text-[12px] font-medium text-[#595959]'>
          {WEEKDAYS.map(w => (
            <span key={w} className='py-1'>{w}</span>
          ))}
        </div>

        {/* Day grid */}
        <div className='grid grid-cols-7 gap-1 text-center'>
          {days.map((day, idx) => {
            if (!day) return <span key={`empty-${idx}`} />
            const isSelected = isSameDay(day, selected)
            const isToday = isSameDay(day, today)
            const isDisabled = outOfRange(day)
            return (
              <button
                key={toIsoDay(day)}
                type='button'
                disabled={isDisabled}
                onClick={() => selectDate(day)}
                aria-pressed={isSelected}
                aria-label={DISPLAY_FORMATTER.format(day)}
                className={cn(
                  'inline-flex size-8 items-center justify-center rounded-lg text-[13px] tabular-nums transition-colors outline-none',
                  'focus-visible:ring-2 focus-visible:ring-[#174B4E]/40',
                  'disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent',
                  isSelected
                    ? 'bg-[#174B4E] font-semibold text-white'
                    : isToday
                      ? 'border border-[#174B4E]/40 bg-[#E3EFEF]/60 font-medium text-[#174B4E] hover:bg-[#E3EFEF]'
                      : 'text-[#172B2C] hover:bg-[#FAF6F2]',
                )}
              >
                {day.getDate()}
              </button>
            )
          })}
        </div>

        {/* Footer quick actions */}
        <div className='mt-3 flex items-center justify-between border-t border-[#172B2C]/10 pt-2.5'>
          <button
            type='button'
            disabled={outOfRange(today)}
            onClick={() => selectDate(today)}
            className='rounded-lg px-2.5 py-1 text-[12px] font-medium text-[#174B4E] transition-colors hover:bg-[#E3EFEF]/60 disabled:opacity-40'
          >
            اليوم
          </button>
          {selected && (
            <button
              type='button'
              onClick={clearDate}
              className='rounded-lg px-2.5 py-1 text-[12px] font-medium text-[#595959] transition-colors hover:bg-[#FAF6F2] hover:text-[#172B2C]'
            >
              مسح
            </button>
          )}
        </div>
      </PopoverPopup>
    </Popover>
  )
}

// Date (close-on-select DatePicker) + time (coss Input) for one "YYYY-MM-DDTHH:mm" value,
// the format <input type="datetime-local"> produced, so callers keep their parsing.
export function DateTimePicker({ id, value = '', onChange, min, invalid = false, disabled = false, 'aria-describedby': describedBy, datePlaceholder = 'اختر اليوم', defaultTime = '10:00' }) {
  const [day = '', time = ''] = String(value || '').split('T')
  const emit = (nextDay, nextTime) => {
    if (!nextDay) return onChange?.('')
    onChange?.(`${nextDay}T${(nextTime || defaultTime).slice(0, 5)}`)
  }
  return (
    <div className='grid grid-cols-[minmax(0,1fr)_minmax(0,112px)] gap-2'>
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
