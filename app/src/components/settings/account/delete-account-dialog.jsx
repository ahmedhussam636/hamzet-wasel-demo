import { useState } from 'react'
import { Alert, PopUp } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { profile as profileApi } from '@/lib/api/endpoints'
import { errorMessage } from '@/lib/api/client'
import { labelClass } from '../utils'

const CONFIRM_WORD = 'حذف'

// Typed confirmation + current password, then POST /me/delete-account
export function DeleteAccountDialog({ open, onClose, onDeleted }) {
  const [typed, setTyped] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const close = () => {
    if (busy) return
    setTyped(''); setPassword(''); setError('')
    onClose()
  }

  const confirm = async () => {
    if (busy || typed.trim() !== CONFIRM_WORD || !password) return
    setBusy(true); setError('')
    try {
      await profileApi.deleteAccount(password)
      setPassword('')
      onDeleted()
    } catch (err) {
      setPassword('')
      setError(errorMessage(err))
    } finally { setBusy(false) }
  }

  return (
    <PopUp
      open={open}
      onClose={close}
      title='حذف الحساب نهائياً؟'
      description={`لا يمكن التراجع عن الحذف. اكتب كلمة «${CONFIRM_WORD}» وكلمة المرور للتأكيد.`}
      actions={
        <>
          <Button variant='destructive' size='lg' loading={busy} disabled={typed.trim() !== CONFIRM_WORD || !password} onClick={confirm}>
            حذف الحساب نهائياً
          </Button>
          <Button variant='outline' size='lg' disabled={busy} onClick={close}>إلغاء</Button>
        </>
      }
    >
      <form className='grid gap-3' onSubmit={e => { e.preventDefault(); confirm() }}>
        <Field>
          <FieldLabel htmlFor='del-confirm' className={labelClass}>اكتب كلمة «{CONFIRM_WORD}» للتأكيد</FieldLabel>
          <Input id='del-confirm' value={typed} onChange={e => setTyped(e.target.value)} autoComplete='off' />
        </Field>
        <Field>
          <FieldLabel htmlFor='del-password' className={labelClass}>كلمة المرور الحالية</FieldLabel>
          <PasswordInput id='del-password' autoComplete='current-password' value={password} onChange={e => setPassword(e.target.value)} />
        </Field>
        {error && <Alert tone='error'>{error}</Alert>}
      </form>
    </PopUp>
  )
}
