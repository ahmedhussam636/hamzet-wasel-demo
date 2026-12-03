import { Link } from 'react-router-dom'
import { BadgeCheck, Clock } from 'lucide-react'
import { AsyncState } from '@/components/async-state'
import { Tag, cardClass } from '@/components/kit'
import { label, pick } from '@/lib/api/normalize'
import { VOLUNTEER_MODES } from '@/lib/constants'
import { useLookups } from '@/lib/lookups'
import { cn } from '@/lib/utils'
import { ProfileRow } from './profile-row'
import { VERIFICATION_LABEL } from './utils'

// The volunteer's own profile (GET /me/volunteer-profile) plus availability days from GET /volunteer/me
export function ProfileCard({ state, days }) {
  const { dayName, govName } = useLookups()

  return (
    <aside className={`${cardClass} order-last p-5 lg:sticky lg:top-22`} aria-labelledby='vol-profile-title'>
      <h2 id='vol-profile-title' className='text-[17px] font-semibold text-[#172B2C]'>ملفك التطوعي</h2>
      <AsyncState state={state} rows={1} loadingLabel='جاري تحميل ملفك' isEmpty={d => !d}>
        {p => {
          const status = pick(p, 'verificationStatus', 'verification_status') || 'unverified'
          const verified = status === 'approved' || status === 'verified'
          const area = [pick(p, 'serviceArea', 'service_area'), p.governorate && govName(p.governorate)].filter(Boolean).join('، ')
          const skills = (Array.isArray(p.skills) ? p.skills : []).map(label).filter(Boolean)
          const hours = pick(p, 'weeklyHours', 'weekly_hours')
          const dayList = (Array.isArray(days) ? days : []).map(dayName).filter(Boolean)
          return (
            <>
              <p className={cn('mt-1.5 flex items-center gap-2 text-[14px] font-medium', verified ? 'text-[#174B4E]' : 'text-[#C8401A]')}>
                {verified ? <BadgeCheck className='size-4' strokeWidth={1.75} aria-hidden='true' /> : <Clock className='size-4' strokeWidth={1.75} aria-hidden='true' />}
                {VERIFICATION_LABEL[status] || status}
              </p>
              <dl className='mt-4'>
                <ProfileRow label='طريقة المساعدة'>{VOLUNTEER_MODES[pick(p, 'helpMode', 'help_mode')] || '—'}</ProfileRow>
                <ProfileRow label='منطقة الخدمة'>{area || 'عن بُعد'}</ProfileRow>
                {dayList.length > 0 && <ProfileRow label='أيام التوفر'>{dayList.join('، ')}</ProfileRow>}
                {typeof hours === 'number' && <ProfileRow label='ساعات أسبوعياً'><bdi className='tabular-nums'>{hours}</bdi></ProfileRow>}
              </dl>
              <p className='mb-2 mt-4 text-[14px] text-[#595959]'>المهارات</p>
              {skills.length
                ? <div className='flex flex-wrap gap-2'>{skills.map(s => <Tag key={s}>{s}</Tag>)}</div>
                : <p className='text-[14px] text-[#595959]'>لم تُضف مهارات بعد. <Link to='/settings' className='font-medium text-[#174B4E] underline underline-offset-4'>أضفها من الإعدادات</Link></p>}
            </>
          )
        }}
      </AsyncState>
    </aside>
  )
}
