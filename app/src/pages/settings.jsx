import { useState } from 'react'
import { ACCOMMODATIONS, EMPLOYMENT_TYPES, NEED_TYPES, WORK_ARRANGEMENTS } from '@/lib/data'
import { useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { Alert, Checkbox, Chip, PageHeader, PopUp, Tag, cardClass } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'

const toggle = (list, v) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v])

export default function Settings() {
  const { db, me, updateProfile, withdrawConsent } = useStore()
  const { setNeeds } = useA11y()
  const { toast } = useToast()
  const [confirmWithdraw, setConfirmWithdraw] = useState(false)

  const profile = db.seekerProfiles[me.user_id]
  const hasConsent = db.consents.some(c => c.user_id === me.user_id && !c.withdrawn_at)

  const set = patch => {
    updateProfile(me.user_id, patch)
    if (patch.need_types) setNeeds(patch.need_types)
    toast('تم تحديث ملف المطابقة وإعادة ترتيب الوظائف', 'info')
  }

  return (
    <div className='grid gap-6'>
      <PageHeader title='إعدادات ملف المطابقة والخصوصية' description='تعديل احتياجاتك وتفضيلات العمل هنا يعيد ترتيب الوظائف في الرئيسية فوراً' />

      <div className={`${cardClass} grid gap-6 p-6`}>
        <fieldset className='grid gap-3'>
          <legend className='mb-1 text-[15px] font-semibold text-[#172B2C]'>نوع الاحتياج</legend>
          <div className='flex flex-wrap gap-2'>
            {NEED_TYPES.map(n => (
              <Chip key={n.name} pressed={profile.need_types.includes(n.name)} onClick={() => set({ need_types: toggle(profile.need_types, n.name) })}>{n.label}</Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className='mb-3 text-[15px] font-semibold text-[#172B2C]'>تسهيلات إضافية</legend>
          <div className='grid gap-2.5 rounded-xl border border-[#172B2C]/12 bg-white p-4 sm:grid-cols-2'>
            {ACCOMMODATIONS.filter(a => !profile.need_types.includes(a.category)).map(a => (
              <Checkbox
                key={a.accommodation_id}
                id={`acc-${a.accommodation_id}`}
                checked={profile.extra_accommodations.includes(a.accommodation_id)}
                onChange={() => set({ extra_accommodations: toggle(profile.extra_accommodations, a.accommodation_id) })}
                label={a.name}
              />
            ))}
          </div>
        </fieldset>

        <div className='grid gap-6 sm:grid-cols-2'>
          <fieldset>
            <legend className='mb-2 text-[15px] font-semibold text-[#172B2C]'>نظام العمل المفضل</legend>
            <div className='flex flex-wrap gap-2'>
              {Object.entries(WORK_ARRANGEMENTS).map(([k, v]) => (
                <Chip key={k} pressed={profile.work_arrangements.includes(k)} onClick={() => set({ work_arrangements: toggle(profile.work_arrangements, k) })}>{v}</Chip>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className='mb-2 text-[15px] font-semibold text-[#172B2C]'>نوع الدوام المفضل</legend>
            <div className='flex flex-wrap gap-2'>
              {Object.entries(EMPLOYMENT_TYPES).map(([k, v]) => (
                <Chip key={k} pressed={profile.employment_types.includes(k)} onClick={() => set({ employment_types: toggle(profile.employment_types, k) })}>{v}</Chip>
              ))}
            </div>
          </fieldset>
        </div>

        <div>
          <p className='mb-2 text-[15px] font-semibold text-[#172B2C]'>مهاراتك</p>
          <div className='flex flex-wrap gap-2'>
            {profile.skills.length ? profile.skills.map(s => <Tag key={s}><bdi>{s}</bdi></Tag>) : <span className='text-[14px] text-[#595959]'>لا توجد مهارات مضافة</span>}
          </div>
        </div>
      </div>

      {/* PopUp confirmation for withdrawing consent */}
      <PopUp
        open={confirmWithdraw}
        onClose={() => setConfirmWithdraw(false)}
        title='سحب الموافقة وحذف بيانات الاحتياج؟'
        description='سيتم حذف نوع الاحتياج المسجل من حسابك فوراً، مع بقاء واجهة الإتاحة قابلة للتخصيص محلياً على جهازك.'
        actions={
          <>
            <Button
              variant='destructive'
              onClick={() => {
                withdrawConsent(me.user_id)
                setConfirmWithdraw(false)
                toast('تم سحب الموافقة وحذف بيانات الاحتياج', 'info')
              }}
            >
              تأكيد الحذف
            </Button>
            <Button variant='outline' onClick={() => setConfirmWithdraw(false)}>إلغاء</Button>
          </>
        }
      />
    </div>
  )
}
