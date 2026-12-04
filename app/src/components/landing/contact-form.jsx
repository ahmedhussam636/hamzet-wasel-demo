import { Mail, Phone, Send } from 'lucide-react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { landing as landingApi } from '@/lib/api/endpoints'
import { isEmail } from './constants'
import { Honeypot } from './honeypot'
import { usePublicForm } from './hooks'

// Layout adapted from Efferd contact-4: intro and contact details beside the form.
// Details come from env so no placeholder numbers ship; each is hidden when unset.
const CONTACT_INFO = [
  { icon: Mail, label: 'البريد الإلكتروني', value: import.meta.env.VITE_CONTACT_EMAIL, href: v => `mailto:${v}` },
  { icon: Phone, label: 'الهاتف', value: import.meta.env.VITE_CONTACT_PHONE, href: v => `tel:${v.replace(/\s/g, '')}` },
].filter(i => i.value)

const EMPTY = { name: '', email: '', message: '' }

function validate(v) {
  if (!v.name.trim() || !v.message.trim()) return 'أكمل جميع حقول التواصل'
  if (!isEmail(v.email)) return 'أدخل بريداً إلكترونياً صحيحاً'
  return ''
}

const submit = (v, website) => landingApi.contact({ name: v.name.trim(), email: v.email.trim(), message: v.message.trim(), website })

export function ContactForm() {
  return (
    <section aria-labelledby='contact-title' className='mx-auto grid w-full max-w-4xl rounded-2xl border border-[#172B2C]/12 bg-white md:grid-cols-[1fr_0.8fr]'>
      <div className='flex flex-col gap-4 p-8 lg:p-10'>
        <h2 id='contact-title' className='text-2xl font-semibold md:text-3xl'>تواصل معنا</h2>
        <p className='max-w-md text-[15px] leading-relaxed text-[#595959] md:text-base'>
          عندك سؤال عن المنصة أو تحتاج مساعدة؟ اكتب لنا رسالتك من هنا.
        </p>
        <p className='max-w-md text-[13px] leading-relaxed text-[#595959] md:text-[14px]'>
          نقرأ كل رسالة ونرد عليك على بريدك الإلكتروني.
        </p>
        {CONTACT_INFO.length > 0 && (
          <ul className='grid gap-1'>
            {CONTACT_INFO.map(({ icon: Icon, label, value, href }) => (
              <li key={label} className='flex items-center gap-3 py-2'>
                <span className='rounded-lg border border-[#172B2C]/12 bg-[#E3EFEF]/50 p-3 text-[#174B4E] shadow-xs'>
                  <Icon className='size-5' aria-hidden='true' />
                </span>
                <span>
                  <span className='block font-medium'>{label}</span>
                  <a href={href(value)} dir='ltr' className='text-[13px] text-[#595959] hover:text-[#174B4E] hover:underline'>{value}</a>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className='flex items-center border-t border-[#172B2C]/12 p-8 md:border-t-0 md:border-s'>
        <ContactFields />
      </div>
    </section>
  )
}

function ContactFields() {
  const f = usePublicForm(EMPTY, { validate, submit, success: 'تم إرسال رسالتك بنجاح' })
  const { values: v, set } = f

  return (
    <form onSubmit={f.onSubmit} noValidate aria-busy={f.busy || undefined} className='relative grid w-full gap-5'>
      <div className='grid gap-2'>
        <Label htmlFor='contact-name'>الاسم الكامل</Label>
        <Input id='contact-name' value={v.name} onChange={set('name')} maxLength={100} autoComplete='name' placeholder='الاسم' />
      </div>
      <div className='grid gap-2'>
        <Label htmlFor='contact-email'>البريد الإلكتروني</Label>
        <Input id='contact-email' type='email' dir='ltr' value={v.email} onChange={set('email')} maxLength={150} autoComplete='email' placeholder='name@example.com' className='text-end' />
      </div>
      <div className='grid gap-2'>
        <Label htmlFor='contact-message'>رسالتك</Label>
        <Textarea id='contact-message' rows={4} value={v.message} onChange={set('message')} maxLength={2000} placeholder='اكتب رسالتك أو استفسارك' />
      </div>
      <Honeypot value={f.website} onChange={f.setWebsite} />
      {f.error && <Alert tone='error'>{f.error}</Alert>}
      <Button type='submit' size='lg' loading={f.busy} className='mt-2 w-full'>
        {!f.busy && <Send className='size-4' aria-hidden='true' />}
        {f.busy ? 'جارٍ الإرسال…' : 'إرسال'}
      </Button>
    </form>
  )
}
