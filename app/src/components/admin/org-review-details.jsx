import { admin } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items, pick, prettyDate } from '@/lib/api/normalize'
import { AsyncState } from '@/components/async-state'
import { SecureFileLink } from './secure-file-link'
import { DOC_LABEL } from './utils'

// Full organization file (description, contact, documents) loaded when the admin expands a request
export function OrgReviewDetails({ reviewId }) {
  const state = useAsync(() => admin.organizationReview(reviewId), [reviewId])

  return (
    <AsyncState state={state} rows={1} loadingLabel='جاري تحميل ملف الجهة' isEmpty={d => !d}>
      {d => {
        const place = [pick(d, 'governorate'), pick(d, 'city')].filter(Boolean).join('، ')
        const docs = items(pick(d, 'documents'))
        return (
          <div className='grid gap-3 rounded-xl bg-[#FAF6F2] p-4'>
            <dl className='grid gap-x-6 gap-y-2 text-[14px] sm:grid-cols-2'>
              {pick(d, 'field') && <div><dt className='text-[#595959]'>المجال</dt><dd className='text-[#172B2C]'>{d.field}</dd></div>}
              {place && <div><dt className='text-[#595959]'>المكان</dt><dd className='text-[#172B2C]'>{place}</dd></div>}
              {pick(d, 'contactInformation') && <div><dt className='text-[#595959]'>التواصل</dt><dd className='text-[#172B2C]'><bdi>{d.contactInformation}</bdi></dd></div>}
              {pick(d, 'website') && <div><dt className='text-[#595959]'>الموقع الإلكتروني</dt><dd><SecureFileLink url={d.website}>زيارة الموقع</SecureFileLink></dd></div>}
            </dl>
            {pick(d, 'description') && <p className='text-[15px] leading-[1.7] text-[#172B2C]'>{d.description}</p>}
            <div>
              <p className='text-[14px] font-medium text-[#172B2C]'>المستندات</p>
              {docs.length === 0
                ? <p className='mt-1 text-[14px] text-[#595959]'>لم تُرفع مستندات بعد</p>
                : (
                  <ul className='mt-1 grid gap-1'>
                    {docs.map(doc => (
                      <li key={doc.documentType} className='flex flex-wrap items-baseline gap-2'>
                        <SecureFileLink url={pick(doc, 'shortLivedUrl', 'url')}>{DOC_LABEL[doc.documentType] || doc.documentType}</SecureFileLink>
                        {doc.uploadedAt && <span className='text-[12px] text-[#595959]'>رُفع في {prettyDate(doc.uploadedAt)}</span>}
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          </div>
        )
      }}
    </AsyncState>
  )
}
