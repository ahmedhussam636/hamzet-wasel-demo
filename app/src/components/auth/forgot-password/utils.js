import { fieldClass } from '@/components/kit'
import { MIN_PASSWORD } from '@/lib/api/normalize'
import { cn } from '@/lib/utils'

export const inputClass = cn(fieldClass, 'min-h-12 text-end')
export const labelClass = 'text-[15px] font-medium'

export const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim())

export function resetProblem({ token, password, confirm }) {
  if (token.trim().length < 4) return 'أدخل رمز إعادة التعيين المرسل إلى بريدك'
  if (password.length < MIN_PASSWORD) return `كلمة المرور الجديدة يجب ألا تقل عن ${MIN_PASSWORD} أحرف`
  if (password !== confirm) return 'كلمتا المرور غير متطابقتين'
  return ''
}
