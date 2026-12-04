import { useMemo, useState } from 'react'
import { cn } from '@/lib/utils'

// Adapted from shadcn/studio waitlist-04: a clickable grid that ripples out from the clicked cell.
export function BackgroundRippleEffect({ rows = 8, cols = 27, cellSize = 56, className }) {
  const [clicked, setClicked] = useState(null)
  const [rippleKey, setRippleKey] = useState(0)

  return (
    <div
      aria-hidden='true'
      className={cn(
        'absolute inset-0 size-full',
        '[--cell-border-color:color-mix(in_oklab,var(--color-mint),var(--hw-ink)_14%)] [--cell-fill-color:var(--color-mint)]',
        className,
      )}
    >
      <div className='relative flex justify-center overflow-hidden'>
        <DivGrid
          key={`base-${rippleKey}`}
          className='mask-radial-from-20% mask-radial-at-top'
          rows={rows}
          cols={cols}
          cellSize={cellSize}
          clicked={clicked}
          onCellClick={(row, col) => { setClicked({ row, col }); setRippleKey(k => k + 1) }}
        />
      </div>
    </div>
  )
}

function DivGrid({ className, rows, cols, cellSize, clicked, onCellClick }) {
  const cells = useMemo(() => Array.from({ length: rows * cols }, (_, i) => i), [rows, cols])

  return (
    <div
      dir='ltr'
      className={cn('relative z-[3]', className)}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
        gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
        width: cols * cellSize,
        height: rows * cellSize,
        marginInline: 'auto',
      }}
    >
      {cells.map(idx => {
        const row = Math.floor(idx / cols)
        const col = idx % cols
        const distance = clicked ? Math.hypot(clicked.row - row, clicked.col - col) : 0
        const style = clicked
          ? { '--delay': `${Math.max(0, distance * 55)}ms`, '--duration': `${200 + distance * 80}ms` }
          : {}

        return (
          <div
            key={idx}
            className={cn(
              'relative border-[0.5px] opacity-40 transition-opacity duration-150 hover:opacity-70 motion-reduce:transition-none',
              clicked && 'animate-cell-ripple motion-reduce:animate-none',
            )}
            style={{ backgroundColor: 'var(--cell-fill-color)', borderColor: 'var(--cell-border-color)', ...style }}
            onClick={() => onCellClick(row, col)}
          />
        )
      })}
    </div>
  )
}
