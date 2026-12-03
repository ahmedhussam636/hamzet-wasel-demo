import { Alert, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { landing as landingApi } from '@/lib/api/endpoints'
import { cn } from '@/lib/utils'
import { isEmail } from './constants'
import { Honeypot } from './honeypot'
import { usePublicForm } from './hooks'

const EMPTY = { email: '' }
const validate = v => (isEmail(v.email) ? '' : 'أدخل بريداً إلكترونياً صحيحاً')
const submit = (v, website) => landingApi.subscribe(v.email.trim(), website)

export function NewsletterForm() {
  const f = usePublicForm(EMPTY, { validate, submit, success: 'تم الاشتراك في النشرة البريدية' })

  return (
    <form onSubmit={f.onSubmit} noValidate aria-labelledby='newsletter-title' className='relative grid gap-4 rounded-2xl bg-[#E3EFEF]/60 p-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <div>
          <h2 id='newsletter-title' className='text-[18px] font-semibold text-[#172B2C]'>اشترك في النشرة البريدية</h2>
          <p className='mt-1 text-[14px] text-[#595959]'>تصلك آخر الوظائف المهيأة وأخبار المبادرات</p>
        </div>
        <div className='flex min-w-[260px] max-w-md flex-1 gap-2'>
          <input type='email' dir='ltr' value={f.values.email} onChange={f.set('email')} maxLength={150} autoComplete='email' placeholder='name@example.com' aria-label='البريد الإلكتروني للاشتراك' className={cn(fieldClass, 'bg-white text-end')} />
          <Button type='submit' size='lg' loading={f.busy} disabled={!f.values.email.trim()}>اشتراك</Button>
        </div>
      </div>
      <Honeypot value={f.website} onChange={f.setWebsite} />
      {f.error && <Alert tone='error'>{f.error}</Alert>}
    </form>
  )
}
