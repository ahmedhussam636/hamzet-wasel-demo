import { useState } from 'react'
import { Plus } from 'lucide-react'
import { sos } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { Alert, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LIMITS, parseDestination } from './utils'

// POST /sos/contacts
export function ContactForm({ onAdded }) {
  const { run, isPending } = useAction()
  const [name, setName] = useState('')
  const [destination, setDestination] = useState('')
  const [error, setError] = useState('')
  const pending = isPending('add')

  const submit = async e => {
    e.preventDefault()
    if (pending) return
    const displayName = name.trim()
    if (!displayName) return setError('أدخل اسم جهة الاتصال')
    if (displayName.length > LIMITS.name) return setError(`الاسم أطول من ${LIMITS.name} حرف`)
    const dest = parseDestination(destination)
    if (dest.error) return setError(dest.error)
    setError('')
    const res = await run('add', () => sos.addContact(displayName, dest.value), {
      success: 'تمت إضافة جهة اتصال الطوارئ',
      onError: msg => setError(msg || 'تعذر إضافة جهة الاتصال'),
    })
    if (res.ok) {
      setName('')
      setDestination('')
      onAdded?.(res.data)
    }
  }

  return (
    <form onSubmit={submit} noValidate className='grid gap-3'>
      <div className='grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]'>
        <input value={name} maxLength={LIMITS.name} onChange={e => { setName(e.target.value); setError('') }} placeholder='الاسم (مثال: أخي أحمد)' aria-label='اسم جهة الاتصال' className={fieldClass} />
        <input dir='ltr' value={destination} maxLength={LIMITS.destination} onChange={e => { setDestination(e.target.value); setError('') }} placeholder='01xxxxxxxxx أو بريد' aria-label='رقم الهاتف أو البريد' className={cn(fieldClass, 'text-end')} />
        <Button type='submit' disabled={pending || !name.trim() || !destination.trim()}>
          <Plus className='size-4' aria-hidden='true' />
          {pending ? 'جارٍ الإضافة…' : 'إضافة'}
        </Button>
      </div>
      {error && <Alert tone='error'>{error}</Alert>}
    </form>
  )
}
