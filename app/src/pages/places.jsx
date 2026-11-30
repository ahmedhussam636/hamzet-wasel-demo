import { useState } from 'react'
import { BadgeCheck, MapPin } from 'lucide-react'
import { FACILITY_TYPES } from '@/lib/data'
import { useStore } from '@/lib/store'
import { Alert, PageHeader, Tag, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const facLabel = id => FACILITY_TYPES.find(f => f.facility_type_id === id).label

export default function Places() {
  const { db, me, reportObstacle } = useStore()
  const [placeId, setPlaceId] = useState(db.places[0]?.place_id || '')
  const [desc, setDesc] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]'>
      <section className='grid min-w-0 content-start gap-6'>
        <PageHeader
          title='الأماكن المهيأة في حرم جامعة المنصورة'
          description='مرافق الإتاحة في كل مكان مع تاريخ آخر تحقق منها، وتنبيهات العوائق الحالية في الطريق'
        />
        <div className='grid gap-4'>
          {db.places.map(p => {
            const obs = db.obstacles.filter(o => o.place_id === p.place_id && o.status === 'active')
            return (
              <article key={p.place_id} className={`${cardClass} grid gap-4 p-5 sm:p-6`}>
                <div>
                  <h2 className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{p.name}</h2>
                  <p className='mt-1 flex items-center gap-1.5 text-[14px] text-[#595959]'>
                    <MapPin className='size-4 shrink-0' strokeWidth={1.75} aria-hidden='true' />{p.address}
                  </p>
                </div>
                <ul className='flex flex-wrap gap-2' aria-label='مرافق الإتاحة'>
                  {p.facilities.map(f => <li key={f}><Tag tone='ok'>{facLabel(f)}</Tag></li>)}
                </ul>
                {obs.map(o => (
                  <Alert key={o.obstacle_id} tone='warning' title={<>عائق أُبلغ عنه في <bdi className='tabular-nums'>{o.reported_at}</bdi></>}>
                    {o.description}
                  </Alert>
                ))}
                <p className='flex items-center gap-1.5 border-t border-[#172B2C]/10 pt-3 text-[13px] text-[#595959]'>
                  <BadgeCheck className='size-4 shrink-0 text-[#174B4E]' strokeWidth={1.75} aria-hidden='true' />
                  آخر تحقق في <bdi className='tabular-nums'>{p.last_verified_at}</bdi> بواسطة {p.verification_source}
                </p>
              </article>
            )
          })}
        </div>
      </section>

      <aside className={`${cardClass} p-5 sm:p-6 lg:sticky lg:top-22`} aria-labelledby='obstacle-title'>
        <h2 id='obstacle-title' className='text-[17px] font-semibold text-[#172B2C]'>الإبلاغ عن عائق في الطريق</h2>
        <p className='mt-1 text-[14px] leading-[1.6] text-[#595959]'>نبّه المستخدمين الآخرين إلى أعمال صيانة أو عائق في طريقهم</p>
        <form
          className='mt-5 grid gap-4'
          onSubmit={e => {
            e.preventDefault()
            if (!desc.trim()) return
            reportObstacle(me.user_id, placeId, desc.trim())
            setDesc(''); setSent(true)
          }}
        >
          <div className='grid gap-2'>
            <label htmlFor='ob-place' className='text-[14px] font-medium text-[#172B2C]'>المكان</label>
            <select id='ob-place' value={placeId} onChange={e => setPlaceId(e.target.value)} className={cn(fieldClass, 'min-h-11')}>
              {db.places.map(p => <option key={p.place_id} value={p.place_id}>{p.name}</option>)}
              <option value=''>طريق عام خارج الأماكن المسجلة</option>
            </select>
          </div>
          <div className='grid gap-2'>
            <label htmlFor='ob-desc' className='text-[14px] font-medium text-[#172B2C]'>وصف العائق</label>
            <textarea id='ob-desc' rows={4} placeholder='ما العائق، وأين يقع تقريباً' value={desc} onChange={e => { setDesc(e.target.value); setSent(false) }} className={cn(fieldClass, 'leading-[1.7]')} required />
          </div>
          <Button type='submit' size='lg' className='w-full'>إرسال البلاغ</Button>
          {sent && <Alert tone='success'>تم إرسال البلاغ، ويظهر الآن للمستخدمين</Alert>}
        </form>
      </aside>
    </div>
  )
}
