import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Alert, Checkbox } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { auth as authApi } from '@/lib/api/endpoints'
import { errorMessage, fieldErrors } from '@/lib/api/client'
import { PasswordField } from './password-field'
import { itemVariants, linkClass } from './styles'

// One generic message for wrong credentials, so the form never reveals which accounts exist
const BAD_CREDENTIALS = 'البريد الإلكتروني أو كلمة المرور غير صحيحة. تحقق منهما ثم حاول مرة أخرى'

export function LoginForm({ submitting, setSubmitting, error, setError, remember, setRemember, onResponse }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const errorId = error ? 'login-error' : undefined

  const submit = async e => {
    e.preventDefault()
    if (submitting) return
    const id = identifier.trim()
    if (!id || !password) return setError('أدخل البريد الإلكتروني أو رقم الهاتف وكلمة المرور')
    setError('')
    setSubmitting(true)
    try {
      const response = await authApi.login({ emailOrPhone: id, email: id.includes('@') ? id : undefined, password, remember })
      setPassword('')
      await onResponse(response)
    } catch (err) {
      const fields = fieldErrors(err)
      const fieldMessage = fields.email || fields.emailorphone || fields.password
      if ([400, 401, 422].includes(err?.status)) setError(fieldMessage || BAD_CREDENTIALS)
      else setError(fieldMessage || errorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className='flex flex-col gap-5' onSubmit={submit} noValidate>
      <motion.div variants={itemVariants}>
        <Field invalid={!!error}>
          <FieldLabel htmlFor='email' className='text-[15px] font-medium text-[#172B2C]'>البريد الإلكتروني أو رقم الهاتف</FieldLabel>
          <Input
            id='email'
            size='lg'
            type='text'
            inputMode='email'
            dir='ltr'
            autoComplete='username'
            value={identifier}
            maxLength={254}
            placeholder='name@example.com'
            onChange={e => { setIdentifier(e.target.value); setError('') }}
            aria-describedby={errorId}
            className='text-end'
          />
        </Field>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Field invalid={!!error}>
          <FieldLabel htmlFor='password' className='text-[15px] font-medium text-[#172B2C]'>كلمة المرور</FieldLabel>
          <PasswordField id='password' value={password} onChange={v => { setPassword(v); setError('') }} invalid={!!error} describedBy={errorId} />
        </Field>
      </motion.div>

      {error && <Alert tone='error'><span id='login-error'>{error}</span></Alert>}

      <motion.div variants={itemVariants} className='flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
        <Checkbox id='remember' checked={remember} onChange={setRemember} label='إبقائي مسجلاً' className='min-h-10 items-center py-2 text-[15px]' />
        <Link to='/forgot-password' className={`inline-flex min-h-10 items-center text-[15px] ${linkClass}`}>نسيت كلمة المرور؟</Link>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Button type='submit' loading={submitting} className='h-12 w-full text-[16px] font-medium focus-visible:ring-offset-2'>
          {submitting ? 'جارٍ تسجيل الدخول…' : 'تسجيل الدخول'}
        </Button>
      </motion.div>
    </form>
  )
}
