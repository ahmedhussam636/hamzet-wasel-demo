import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Camera, LogOut, Trash2 } from 'lucide-react'
import { CITIES } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Alert, PopUp, UserAvatar, cardClass, fieldClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const field = cn(fieldClass, 'min-h-11')
const labelClass = 'text-[15px] font-medium text-[#172B2C]'

// Same card shape as the other settings sections
export function SettingsSection({ id, title, purpose, as: Tag = 'section', tone, children, ...rest }) {
  return (
    <Tag
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(cardClass, 'scroll-mt-24 p-5 sm:p-6', tone === 'danger' && 'border-[#D93E39]/25')}
      {...rest}
    >
      <header className='border-b border-[#172B2C]/10 pb-5'>
        <h2 id={`${id}-title`} tabIndex={-1} className='text-[20px] font-semibold leading-[1.4] text-[#172B2C] outline-none'>{title}</h2>
        <p className='mt-1 max-w-[60ch] text-[15px] leading-[1.7] text-[#595959]'>{purpose}</p>
      </header>
      <div className='mt-6 grid gap-6'>{children}</div>
    </Tag>
  )
}

// Shrinks a picked photo to a small square so it fits comfortably in local storage
function readAsSmallImage(file, size = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const side = Math.min(img.width, img.height)
        const canvas = document.createElement('canvas')
        canvas.width = size
        canvas.height = size
        canvas.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size)
        resolve(canvas.toDataURL('image/jpeg', 0.85))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export function AccountSection() {
  const { db, me, updateUser } = useStore()
  const { toast } = useToast()
  const fileRef = useRef(null)
  const [name, setName] = useState(me.display_name)
  const [email, setEmail] = useState(me.email)
  const [phone, setPhone] = useState(me.phone || '')
  const [city, setCity] = useState(me.city || '')
  const [error, setError] = useState('')

  const pickPhoto = async e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('اختر ملف صورة بصيغة JPG أو PNG')
    try {
      updateUser(me.user_id, { avatar: await readAsSmallImage(file) })
      setError('')
      toast('تم تحديث الصورة')
    } catch {
      setError('تعذرت قراءة الصورة، جرّب صورة أخرى')
    }
  }

  const save = e => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) return setError('أدخل الاسم (حرفين على الأقل)')
    if (!email.includes('@') || !email.includes('.')) return setError('أدخل بريداً إلكترونياً صحيحاً')
    const taken = db.users.some(u => u.user_id !== me.user_id && u.email.toLowerCase() === email.trim().toLowerCase())
    if (taken) return setError('هذا البريد مستخدم في حساب آخر، اختر بريداً غيره')
    updateUser(me.user_id, { display_name: name.trim(), email: email.trim(), phone: phone.trim(), city })
    toast('تم حفظ بيانات الحساب')
  }

  return (
    <SettingsSection as='form' id='account' onSubmit={save} title='بيانات الحساب' purpose='صورتك واسمك وطرق التواصل معك، وتظهر في المحادثات والطلبات'>
      <div className='flex flex-wrap items-center gap-5'>
        <UserAvatar user={me} size={80} />
        <div className='flex flex-wrap gap-2'>
          <Button type='button' variant='outline' size='lg' onClick={() => fileRef.current?.click()}>
            <Camera className='size-4' aria-hidden='true' />
            {me.avatar ? 'تغيير الصورة' : 'إضافة صورة'}
          </Button>
          {me.avatar && (
            <Button type='button' variant='ghost' size='lg' onClick={() => { updateUser(me.user_id, { avatar: null }); toast('تم حذف الصورة', 'info') }}>
              حذف الصورة
            </Button>
          )}
          <input ref={fileRef} type='file' accept='image/*' onChange={pickPhoto} className='sr-only' aria-label='اختيار صورة الحساب' tabIndex={-1} />
        </div>
      </div>

      <div className='grid gap-5 sm:grid-cols-2'>
        <div className='grid gap-2'>
          <label htmlFor='acc-name' className={labelClass}>{me.role === 'company' || me.role === 'association' ? 'اسم مسؤول الحساب' : 'الاسم'}</label>
          <input id='acc-name' autoComplete='name' value={name} onChange={e => setName(e.target.value)} className={field} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='acc-city' className={labelClass}>المدينة</label>
          <select id='acc-city' value={city} onChange={e => setCity(e.target.value)} className={field}>
            {!CITIES.includes(city) && city && <option value={city}>{city}</option>}
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className='grid gap-2'>
          <label htmlFor='acc-email' className={labelClass}>البريد الإلكتروني</label>
          <input id='acc-email' type='email' autoComplete='email' dir='ltr' value={email} onChange={e => setEmail(e.target.value)} className={cn(field, 'text-end')} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='acc-phone' className={labelClass}>رقم الهاتف</label>
          <input id='acc-phone' type='tel' autoComplete='tel' dir='ltr' value={phone} onChange={e => setPhone(e.target.value.replace(/[^\d+ ]/g, ''))} placeholder='+201012345678' className={cn(field, 'text-end')} />
        </div>
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <div className='border-t border-[#172B2C]/10 pt-5'>
        <Button type='submit' size='lg'>حفظ بيانات الحساب</Button>
      </div>
    </SettingsSection>
  )
}

export function OrganizationSection({ org }) {
  const { updateOrganization } = useStore()
  const { toast } = useToast()
  const [name, setName] = useState(org.name)
  const [fieldName, setFieldName] = useState(org.field || '')
  const [city, setCity] = useState(org.city || '')
  const [description, setDescription] = useState(org.description || '')
  const [error, setError] = useState('')
  const isCompany = org.organization_type === 'company'
  const status = { approved: 'معتمدة من الإدارة', pending: 'قيد مراجعة الإدارة', rejected: 'رفضت الإدارة الطلب' }[org.approval_status]

  const save = e => {
    e.preventDefault()
    if (name.trim().length < 2) return setError(isCompany ? 'أدخل اسم الشركة' : 'أدخل اسم الجمعية')
    setError('')
    updateOrganization(org.organization_id, { name: name.trim(), field: fieldName.trim(), city, description: description.trim() })
    toast(isCompany ? 'تم حفظ ملف الشركة' : 'تم حفظ ملف الجمعية')
  }

  return (
    <SettingsSection
      as='form'
      id='organization'
      onSubmit={save}
      title={isCompany ? 'ملف الشركة' : 'ملف الجمعية'}
      purpose={isCompany ? 'يظهر للباحثين عن عمل مع كل وظيفة تنشرها' : 'يظهر للمستفيدين في دليل الجمعيات'}
    >
      <p className={cn('text-[14px]', org.approval_status === 'approved' ? 'text-[#174B4E]' : 'text-[#8A3F24]')}>حالة الحساب: {status}</p>

      <div className='grid gap-5 sm:grid-cols-2'>
        <div className='grid gap-2'>
          <label htmlFor='org-name' className={labelClass}>{isCompany ? 'اسم الشركة' : 'اسم الجمعية'}</label>
          <input id='org-name' value={name} onChange={e => setName(e.target.value)} className={field} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='org-field' className={labelClass}>المجال</label>
          <input id='org-field' value={fieldName} onChange={e => setFieldName(e.target.value)} className={field} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='org-city' className={labelClass}>{isCompany ? 'مقر الشركة' : 'مقر الجمعية'}</label>
          <select id='org-city' value={city} onChange={e => setCity(e.target.value)} className={field}>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>
      <div className='grid gap-2'>
        <label htmlFor='org-about' className={labelClass}>نبذة</label>
        <textarea id='org-about' rows={4} value={description} onChange={e => setDescription(e.target.value)} className={cn(field, 'leading-[1.7]')} />
      </div>

      {error && <Alert tone='error'>{error}</Alert>}

      <div className='border-t border-[#172B2C]/10 pt-5'>
        <Button type='submit' size='lg'>{isCompany ? 'حفظ ملف الشركة' : 'حفظ ملف الجمعية'}</Button>
      </div>
    </SettingsSection>
  )
}

export function PasswordSection() {
  const { me, changePassword } = useStore()
  const { toast } = useToast()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')

  const save = e => {
    e.preventDefault()
    setError('')
    if (me.password ? current !== me.password : current.length < 6) return setError('كلمة المرور الحالية غير صحيحة')
    if (next.length < 6) return setError('كلمة المرور الجديدة يجب ألا تقل عن 6 أحرف')
    if (next !== confirm) return setError('كلمتا المرور الجديدتان غير متطابقتين')
    changePassword(me.user_id, next)
    setCurrent(''); setNext(''); setConfirm('')
    toast('تم تغيير كلمة المرور')
  }

  const type = show ? 'text' : 'password'
  return (
    <SettingsSection as='form' id='security' onSubmit={save} title='كلمة المرور' purpose='استخدم 6 أحرف على الأقل، ولا تشاركها مع أحد'>
      <div className='grid gap-5 sm:grid-cols-3'>
        <div className='grid gap-2'>
          <label htmlFor='pw-current' className={labelClass}>الحالية</label>
          <input id='pw-current' type={type} dir='ltr' autoComplete='current-password' value={current} onChange={e => setCurrent(e.target.value)} className={cn(field, 'text-end')} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='pw-new' className={labelClass}>الجديدة</label>
          <input id='pw-new' type={type} dir='ltr' autoComplete='new-password' value={next} onChange={e => setNext(e.target.value)} className={cn(field, 'text-end')} />
        </div>
        <div className='grid gap-2'>
          <label htmlFor='pw-confirm' className={labelClass}>تأكيد الجديدة</label>
          <input id='pw-confirm' type={type} dir='ltr' autoComplete='new-password' value={confirm} onChange={e => setConfirm(e.target.value)} className={cn(field, 'text-end')} />
        </div>
      </div>
      <label className='flex min-h-10 w-fit cursor-pointer items-center gap-2 text-[14px] text-[#172B2C]'>
        <input type='checkbox' checked={show} onChange={e => setShow(e.target.checked)} className='size-5 accent-[#174B4E]' />
        إظهار كلمات المرور
      </label>

      {error && <Alert tone='error'>{error}</Alert>}

      <div className='border-t border-[#172B2C]/10 pt-5'>
        <Button type='submit' size='lg'>تغيير كلمة المرور</Button>
      </div>
    </SettingsSection>
  )
}

export function SessionSection() {
  const navigate = useNavigate()
  const { me, signOut, deleteAccount } = useStore()
  const { toast } = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [typed, setTyped] = useState('')
  const isAdmin = me.role === 'admin'
  const ownsOrg = me.role === 'company' || me.role === 'association'

  return (
    <SettingsSection id='session' tone='danger' title='الخروج وحذف الحساب' purpose='الخروج من هذا الجهاز، أو حذف حسابك وكل بياناته نهائياً'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <p className='text-[15px] text-[#172B2C]'>تسجيل الخروج من هذا الجهاز</p>
        <Button type='button' variant='outline' size='lg' onClick={() => { signOut(); navigate('/login') }}>
          <LogOut className='size-4 -scale-x-100' aria-hidden='true' />
          تسجيل الخروج
        </Button>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-4 border-t border-[#172B2C]/10 pt-6'>
        <div className='min-w-0 basis-72'>
          <p className='text-[15px] font-medium text-[#172B2C]'>حذف الحساب</p>
          <p className='mt-1 text-[14px] leading-[1.7] text-[#595959]'>
            {isAdmin
              ? 'حساب إدارة المنصة لا يُحذف من الإعدادات، لأن المنصة تحتاج مسؤولاً واحداً على الأقل.'
              : ownsOrg
                ? 'نحذف الحساب وملف الجهة وكل ما نشرته، والطلبات المقدمة عليها.'
                : 'نحذف الحساب وكل طلباتك ومحادثاتك وبيانات احتياجك.'}
          </p>
        </div>
        {!isAdmin && (
          <Button type='button' variant='outline' size='lg' className='border-[#D93E39]/40 text-[#D93E39] hover:border-[#D93E39] hover:bg-[#D93E39]/8' onClick={() => setConfirmDelete(true)}>
            <Trash2 className='size-4' aria-hidden='true' />
            حذف الحساب
          </Button>
        )}
      </div>

      <PopUp
        open={confirmDelete}
        onClose={() => { setConfirmDelete(false); setTyped('') }}
        title='حذف الحساب نهائياً؟'
        description='لا يمكن التراجع عن الحذف. اكتب كلمة «حذف» للتأكيد.'
        actions={
          <>
            <Button
              variant='destructive'
              size='lg'
              disabled={typed.trim() !== 'حذف'}
              onClick={() => {
                deleteAccount(me.user_id)
                navigate('/login')
                toast('تم حذف الحساب', 'info')
              }}
            >
              حذف الحساب نهائياً
            </Button>
            <Button variant='outline' size='lg' onClick={() => { setConfirmDelete(false); setTyped('') }}>إلغاء</Button>
          </>
        }
      >
        <label htmlFor='del-confirm' className='sr-only'>اكتب حذف للتأكيد</label>
        <input id='del-confirm' value={typed} onChange={e => setTyped(e.target.value)} placeholder='حذف' className={field} />
      </PopUp>
    </SettingsSection>
  )
}
