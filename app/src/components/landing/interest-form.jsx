import { useState } from 'react'
import { ArrowLeft, Check, Users } from 'lucide-react'
import { Alert } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { landing as landingApi } from '@/lib/api/endpoints'
import { isEgyptMobile, normalizeEgyptPhone } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'
import { ROLES, isEmail } from './constants'
import { Honeypot } from './honeypot'
import { usePublicForm } from './hooks'
import { PhoneField } from '@/components/ui/phone-field'

// Layout adapted from Ballmac newsletter-1: account-type chips, then the contact fields.
const EMPTY = { role: 'beneficiary', name: '', email: '', phone: '', city: '' }

function validate(v) {
  if (v.name.trim().length < 2) return 'أدخل الاسم الكامل'
  if (!isEmail(v.email)) return 'أدخل بريداً إلكترونياً صحيحاً'
  if (v.phone.trim() && !isEgyptMobile(v.phone)) return 'أدخل رقم هاتف مصري صحيح يبدأ بـ 01، أو اتركه فارغاً'
  return ''
}

const send = (v, website) => landingApi.interest({
  role: v.role,
  name: v.name.trim(),
  email: v.email.trim(),
  phone: v.phone.trim() ? normalizeEgyptPhone(v.phone) : null,
  city: v.city.trim() || null,
  note: null,
  website,
})

export function InterestForm() {
  const [sentTo, setSentTo] = useState('')
  const f = usePublicForm(EMPTY, {
    validate,
    submit: async (v, website) => { await send(v, website); setSentTo(v.email.trim()) },
    success: 'تم تسجيل اهتمامك بنجاح، سنتواصل معك قريباً',
  })
  const { values: v, set } = f
  const errorId = 'interest-error'

  return (
    <section aria-labelledby='interest-title' className='relative isolate overflow-hidden rounded-[2rem] border border-ink/12 bg-surface'>
      <div aria-hidden='true' className='absolute inset-0 -z-10'>
        <div className='absolute -top-24 -end-16 size-[24rem] rounded-full bg-mint blur-[100px]' />
        <div className='absolute -bottom-32 -start-10 size-[22rem] rounded-full bg-peach blur-[100px]' />
      </div>

      <div className='p-8 sm:p-12 lg:p-16'>
        <p className='flex items-center gap-2 text-[14px] font-medium text-ink-muted'>
          <Users className='size-4' aria-hidden='true' />
          سجّل اهتمامك
        </p>
        <h2 id='interest-title' className='mt-4 text-3xl font-semibold text-balance sm:text-4xl lg:text-5xl'>
          كن جزءاً من همزة وصل من البداية
        </h2>
        <p className='mt-4 max-w-2xl text-lg text-pretty text-ink-muted'>
          اختر نوع حسابك واترك بياناتك، وسنتواصل معك عند فتح التسجيل لفئتك.
        </p>

        {sentTo ? (
          <div role='status' className='mt-8 flex max-w-xl items-start gap-3 rounded-2xl border border-ink/12 bg-surface/70 p-4 backdrop-blur'>
            <span className='mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-mint text-brand'>
              <Check className='size-4' aria-hidden='true' />
            </span>
            <p className='text-[14px]'>
              <span className='block font-semibold'>تم تسجيل اهتمامك.</span>
              <span className='text-ink-muted'>سنراسلك على <span dir='ltr'>{sentTo}</span> فور فتح التسجيل.</span>
            </p>
            <button type='button' onClick={() => setSentTo('')} className='ms-auto shrink-0 text-[13px] font-medium text-brand underline-offset-4 hover:underline'>
              تسجيل آخر
            </button>
          </div>
        ) : (
          <form onSubmit={f.onSubmit} noValidate aria-busy={f.busy || undefined} className='relative mt-8 max-w-2xl'>
            <fieldset disabled={f.busy} className='contents'>
              <fieldset className='mb-5'>
                <legend className='mb-2 text-[14px] font-medium'>نوع الحساب</legend>
                <div className='flex flex-wrap gap-1.5'>
                  {ROLES.map(r => {
                    const on = v.role === r.value
                    return (
                      <label
                        key={r.value}
                        className={cn(
                          'inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[14px] font-medium transition-colors',
                          'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-brand/25',
                          on
                            ? 'border-transparent bg-[#172B2C] text-white'
                            : 'border-ink/16 bg-surface/70 text-ink-muted hover:bg-mint hover:text-ink',
                        )}
                      >
                        <input type='radio' name='role' value={r.value} checked={on} onChange={set('role')} className='sr-only' />
                        {on && <Check className='size-3.5' aria-hidden='true' />}
                        {r.label}
                      </label>
                    )
                  })}
                </div>
              </fieldset>

              <div className='grid gap-2 sm:grid-cols-2'>
                <Input value={v.name} onChange={set('name')} maxLength={100} autoComplete='name' placeholder='الاسم الكامل' aria-label='الاسم الكامل' className='bg-surface/80' />
                <Input type='email' dir='ltr' value={v.email} onChange={set('email')} maxLength={150} autoComplete='email' placeholder='name@example.com' aria-label='البريد الإلكتروني' aria-describedby={f.error ? errorId : undefined} className='bg-surface/80 text-end' />
                <PhoneField id='interest-phone' label='رقم الهاتف (اختياري)' hideLabel value={v.phone} onChange={phone => set('phone')({ target: { value: phone } })} />
                <Input value={v.city} onChange={set('city')} maxLength={80} placeholder='المحافظة / المدينة (اختياري)' aria-label='المحافظة أو المدينة (اختياري)' className='bg-surface/80' />
              </div>

              <Honeypot value={f.website} onChange={f.setWebsite} />
              {f.error && <div id={errorId} className='mt-3'><Alert tone='error'>{f.error}</Alert></div>}

              <div className='mt-4 flex flex-wrap items-center gap-x-4 gap-y-2'>
                <Button type='submit' size='lg' loading={f.busy} className='rounded-full px-6'>
                  {f.busy ? 'جارٍ التسجيل…' : <>سجّل اهتمامي <ArrowLeft aria-hidden='true' /></>}
                </Button>
                <p className='text-[13px] text-ink-muted'>نستخدم بياناتك للتواصل معك بخصوص التسجيل فقط.</p>
              </div>
            </fieldset>
          </form>
        )}
      </div>
    </section>
  )
}
