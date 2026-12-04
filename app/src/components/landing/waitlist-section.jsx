import { ArrowLeft, Mail, Users } from 'lucide-react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { BackgroundRippleEffect } from '@/components/ui/background-ripple-effect'
import { landing as landingApi } from '@/lib/api/endpoints'
import { isEmail } from './constants'
import { Honeypot } from './honeypot'
import { usePublicForm } from './hooks'

const EMPTY = { email: '' }
const validate = v => (isEmail(v.email) ? '' : 'أدخل بريداً إلكترونياً صحيحاً')
const submit = (v, website) => landingApi.subscribe(v.email.trim(), website)

// Waitlist block (adapted from shadcn/studio waitlist-04); replaces the old newsletter form.
// `members` is an optional real count from the public stats; the badge is hidden without it.
export function WaitlistSection({ members }) {
  const f = usePublicForm(EMPTY, { validate, submit, success: 'تمت إضافتك إلى قائمة الانتظار' })
  const count = Number(members)

  return (
    <section aria-labelledby='waitlist-title' className='relative overflow-hidden rounded-3xl border border-[#172B2C]/12 bg-white'>
      <BackgroundRippleEffect cellSize={50} rows={8} />
      <div className='pointer-events-none relative z-[4] flex flex-col items-center gap-6 px-4 py-14 text-center sm:py-20'>
        {count > 0 && (
          <span className='inline-flex items-center gap-1.5 rounded-full bg-[#E3EFEF] px-3 py-1 text-[13px] font-medium text-[#174B4E]'>
            <Users className='size-3.5' aria-hidden='true' />
            +{count.toLocaleString('ar-EG')} عضو في المنصة
          </span>
        )}

        <div className='flex flex-col items-center gap-3'>
          <h2 id='waitlist-title' className='text-2xl font-semibold text-balance sm:text-3xl lg:text-4xl'>
            انضم لقائمة الانتظار وكن من الأوائل
          </h2>
          <p className='max-w-xl text-[16px] text-[#595959] sm:text-lg'>
            نفتح الدعوات على دفعات لنحافظ على جودة التجربة. سجّل بريدك وسنخبرك بأحدث الوظائف المهيأة والمبادرات فور إطلاقها.
          </p>
        </div>

        <form onSubmit={f.onSubmit} noValidate className='pointer-events-auto relative grid w-full max-w-md gap-1.5'>
          <div className='flex gap-2.5 max-sm:flex-col'>
            <InputGroup className='flex-1'>
              <InputGroupAddon align='inline-start' className='ps-3'>
                <Mail aria-hidden='true' />
              </InputGroupAddon>
              <InputGroupInput
                type='email'
                dir='ltr'
                size='lg'
                value={f.values.email}
                onChange={f.set('email')}
                maxLength={150}
                autoComplete='email'
                placeholder='name@example.com'
                aria-label='البريد الإلكتروني'
                aria-invalid={f.error ? true : undefined}
                className='text-end'
              />
            </InputGroup>
            <Button type='submit' size='lg' loading={f.busy} disabled={!f.values.email.trim()}>
              انضم الآن
              <ArrowLeft aria-hidden='true' />
            </Button>
          </div>
          <p className='text-[13px] text-[#595959]'>بلا رسائل مزعجة، فقط ما يهمك.</p>
          <Honeypot value={f.website} onChange={f.setWebsite} />
          {f.error && <Alert tone='error'>{f.error}</Alert>}
        </form>
      </div>
    </section>
  )
}
