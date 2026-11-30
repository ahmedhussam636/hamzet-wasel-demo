import { createContext, useCallback, useContext, useState } from 'react'
import { CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])

  const push = useCallback((message, tone = 'success') => {
    const id = Math.random().toString(36).slice(2, 8)
    setItems(prev => [...prev.slice(-2), { id, message, tone }])
    setTimeout(() => {
      setItems(prev => prev.filter(x => x.id !== id))
    }, 3200)
  }, [])

  const dismiss = id => setItems(prev => prev.filter(x => x.id !== id))

  return (
    <ToastCtx.Provider value={{ toast: push }}>
      {children}
      <div
        aria-live='polite'
        className='pointer-events-none fixed bottom-20 end-4 z-50 flex w-full max-w-xs flex-col gap-2 md:bottom-5 md:end-5'
      >
        {items.map(item => {
          const Icon = item.tone === 'error' ? XCircle : item.tone === 'info' ? Info : CheckCircle2
          const styles = item.tone === 'error'
            ? 'border-[#D93E39]/35 bg-[#D93E39] text-white'
            : item.tone === 'info'
              ? 'border-[#237272]/35 bg-[#237272] text-white'
              : 'border-[#174B4E]/35 bg-[#174B4E] text-white'
          return (
            <div
              key={item.id}
              className={cn('enter pointer-events-auto flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[14px] font-medium shadow-[0_8px_24px_rgba(23,43,44,0.12)]', styles)}
            >
              <span className='flex items-center gap-2'>
                <Icon className='size-4 shrink-0' />
                <span>{item.message}</span>
              </span>
              <button type='button' onClick={() => dismiss(item.id)} aria-label='إغلاق الإشعار' className='opacity-80 hover:opacity-100'>
                <X className='size-4' />
              </button>
            </div>
          )
        })}
      </div>
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)
