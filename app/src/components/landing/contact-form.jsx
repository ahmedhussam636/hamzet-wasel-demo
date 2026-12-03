import { Mail, Send } from 'lucide-react'
import { Alert, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { landing as landingApi } from '@/lib/api/endpoints'
import { cn } from '@/lib/utils'
import { isEmail } from './constants'
import { Honeypot } from './honeypot'
import { usePublicForm } from './hooks'

const EMPTY = { name: '', email: '', message: '' }

function validate(v) {
  if (!v.name.trim() || !v.message.trim()) return 'أكمل جميع حقول التواصل'
  if (!isEmail(v.email)) return 'أدخل بريداً إلكترونياً صحيحاً'
  return ''
}

const submit = (v, website) => landingApi.contact({ name: v.name.trim(), email: v.email.trim(), message: v.message.trim(), website })

export function ContactForm() {
  const f = usePublicForm(EMPTY, { validate, submit, success: 'تم إرسال رسالتك بنجاح' })
  const { values: v, set } = f

  return (
    <form onSubmit={f.onSubmit} noValidate className={cn(cardClass, 'relative grid gap-4 p-6')} aria-labelledby='contact-title'>
      <div className='flex items-center gap-2.5'>
        <Mail className='size-5 text-[#174B4E]' aria-hidden='true' />
        <h2 id='contact-title' className='text-[20px] font-semibold'>تواصل معنا</h2>
      </div>
      <input value={v.name} onChange={set('name')} maxLength={100} autoComplete='name' placeholder='الاسم' aria-label='الاسم' className={fieldClass} />
      <input type='email' dir='ltr' value={v.email} onChange={set('email')} maxLength={150} autoComplete='email' placeholder='البريد الإلكتروني' aria-label='البريد الإلكتروني' className={cn(fieldClass, 'text-end')} />
      <textarea rows={4} value={v.message} onChange={set('message')} maxLength={2000} placeholder='اكتب رسالتك أو استفسارك' aria-label='رسالتك' className={fieldClass} />
      <Honeypot value={f.website} onChange={f.setWebsite} />
      {f.error && <Alert tone='error'>{f.error}</Alert>}
      <Button type='submit' size='lg' variant='outline' loading={f.busy}>
        {!f.busy && <Send className='size-4' aria-hidden='true' />}
        {f.busy ? 'جارٍ الإرسال…' : 'إرسال الرسالة'}
      </Button>
    </form>
  )
}
