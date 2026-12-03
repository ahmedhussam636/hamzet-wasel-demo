import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Trash2 } from 'lucide-react'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { useStore } from '@/lib/store'
import { SettingsSection } from '../settings-section'
import { dangerOutline } from '../utils'
import { DeleteAccountDialog } from './delete-account-dialog'

export function SessionSection() {
  const navigate = useNavigate()
  const { me, signOut } = useStore()
  const { toast } = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const isAdmin = me.role === 'admin'
  const ownsOrg = me.role === 'company' || me.role === 'association'

  const leave = () => { signOut(); navigate('/login') }
  const onDeleted = () => {
    setConfirmDelete(false)
    leave()
    toast('تم حذف الحساب', 'info')
  }

  return (
    <SettingsSection id='session' tone='danger' title='الخروج وحذف الحساب' purpose='الخروج من هذا الجهاز، أو حذف حسابك وكل بياناته نهائياً'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <p className='text-[15px] text-[#172B2C]'>تسجيل الخروج من هذا الجهاز</p>
        <Button type='button' variant='outline' size='lg' onClick={leave}>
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
          <Button type='button' variant='outline' size='lg' className={dangerOutline} onClick={() => setConfirmDelete(true)}>
            <Trash2 className='size-4' aria-hidden='true' />
            حذف الحساب
          </Button>
        )}
      </div>

      <DeleteAccountDialog open={confirmDelete} onClose={() => setConfirmDelete(false)} onDeleted={onDeleted} />
    </SettingsSection>
  )
}
