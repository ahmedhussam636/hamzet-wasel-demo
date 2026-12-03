import { admin } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items, pick, prettyDateTime } from '@/lib/api/normalize'
import { VOLUNTEER_MODES } from '@/lib/constants'
import { AsyncState } from '@/components/async-state'
import { SecureFileLink } from './secure-file-link'
import { EVIDENCE_LABEL, SOCIAL_LABEL } from './utils'

const LEVEL_LABEL = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' }

// Volunteer verification file: contact, help mode, evidence photos and social links
export function VolunteerReviewDetails({ reviewId }) {
  const state = useAsync(() => admin.volunteerReview(reviewId), [reviewId])

  return (
    <AsyncState state={state} rows={1} loadingLabel='جاري تحميل ملف المتطوع' isEmpty={d => !d}>
      {d => {
        const evidence = items(pick(d, 'evidence'))
        const socials = items(pick(d, 'socialLinks')).filter(s => s?.url)
        return (
          <div className='grid gap-3 rounded-xl bg-[#FAF6F2] p-4'>
            <dl className='grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2'>
              {d.phone && <div><dt className='text-[#595959]'>الهاتف</dt><dd className='text-[#172B2C]'><bdi dir='ltr'>{d.phone}</bdi></dd></div>}
              {d.helpMode && <div><dt className='text-[#595959]'>طريقة المساعدة</dt><dd className='text-[#172B2C]'>{VOLUNTEER_MODES[d.helpMode] || d.helpMode}</dd></div>}
              {d.serviceArea && <div><dt className='text-[#595959]'>منطقة الخدمة</dt><dd className='text-[#172B2C]'>{d.serviceArea}</dd></div>}
              {d.skillLevel && <div><dt className='text-[#595959]'>مستوى الخبرة</dt><dd className='text-[#172B2C]'>{LEVEL_LABEL[d.skillLevel] || d.skillLevel}</dd></div>}
              {typeof d.weeklyHours === 'number' && <div><dt className='text-[#595959]'>ساعات أسبوعياً</dt><dd className='tabular-nums text-[#172B2C]'>{d.weeklyHours}</dd></div>}
              {d.interviewAt && <div><dt className='text-[#595959]'>موعد المقابلة</dt><dd className='text-[#172B2C]'>{prettyDateTime(d.interviewAt)}</dd></div>}
            </dl>
            <div>
              <p className='text-[14px] font-medium text-[#172B2C]'>مستندات الهوية</p>
              {evidence.length === 0
                ? <p className='mt-1 text-[14px] text-[#595959]'>لم تُرفع مستندات بعد</p>
                : (
                  <ul className='mt-1 flex flex-wrap gap-x-5 gap-y-1'>
                    {evidence.map(ev => (
                      <li key={ev.evidenceId || ev.evidenceType}>
                        <SecureFileLink url={pick(ev, 'shortLivedUrl', 'url')}>{EVIDENCE_LABEL[ev.evidenceType] || ev.evidenceType}</SecureFileLink>
                      </li>
                    ))}
                  </ul>
                )}
            </div>
            {socials.length > 0 && (
              <div>
                <p className='text-[14px] font-medium text-[#172B2C]'>حسابات التواصل</p>
                <ul className='mt-1 flex flex-wrap gap-x-5 gap-y-1'>
                  {socials.map(s => (
                    <li key={s.platform || s.url}><SecureFileLink url={s.url}>{SOCIAL_LABEL[s.platform] || s.platform}</SecureFileLink></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      }}
    </AsyncState>
  )
}
