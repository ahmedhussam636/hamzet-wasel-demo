import { useState } from 'react'
import { AlertTriangle, MapPin } from 'lucide-react'
import { FACILITY_TYPES } from '@/lib/data'
import { useStore } from '@/lib/store'
import { PageHeader, Tag, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'

const facLabel = id => FACILITY_TYPES.find(f => f.facility_type_id === id).label

export default function Places() {
  const { db, me, reportObstacle } = useStore()
  const [placeId, setPlaceId] = useState(db.places[0]?.place_id || '')
  const [desc, setDesc] = useState('')
  const [sent, setSent] = useState(false)

  return (
    <div className='grid gap-8 lg:grid-cols-[1fr_340px]'>
      <section className='grid content-start gap-4'>
        <PageHeader title='الأماكن المهيأة — حرم جامعة المنصورة' description='مرافق الإتاحة الموثقة مع تاريخ آخر تحقق وبلاغات عوائق الطريق' />
        {db.places.map(p => {
          const obs = db.obstacles.filter(o => o.place_id === p.place_id && o.status === 'active')
          return (
            <article key={p.place_id} className={`${cardClass} grid gap-3 p-6`}>
              <div className='flex flex-wrap items-start justify-between gap-2'>
                <div>
                  <h2 className='text-lg font-medium'>{p.name}</h2>
                  <p className='flex items-center gap-1.5 text-[14px] text-muted-foreground'><MapPin className='size-4' /> {p.address}</p>
                </div>
                <span className='text-[13px] text-muted-foreground'>آخر تحقق: <bdi className='tabular-nums'>{p.last_verified_at}</bdi> ({p.verification_source})</span>
              </div>
              <div className='flex flex-wrap gap-2'>
                {p.facilities.map(f => <Tag key={f} tone='ok'>{facLabel(f)}</Tag>)}
              </div>
              {obs.map(o => (
                <p key={o.obstacle_id} className='flex items-center gap-2 rounded-lg bg-peach px-3 py-2 text-[14px] text-terracotta-ink'>
                  <AlertTriangle className='size-4 shrink-0' /> تنبيه عائق ({o.reported_at}): {o.description}
                </p>
              ))}
            </article>
          )
        })}
      </section>

      <aside className={`${cardClass} h-fit p-5 lg:sticky lg:top-24`}>
        <h2 className='text-[17px] font-medium'>الإبلاغ عن عائق طريق</h2>
        <p className='mt-1 text-[14px] text-muted-foreground'>تنبيه المستخدمين الآخرين عند وجود أعمال صيانة أو عائق</p>
        <form
          className='mt-4 grid gap-3'
          onSubmit={e => {
            e.preventDefault()
            if (!desc.trim()) return
            reportObstacle(me.user_id, placeId, desc.trim())
            setDesc(''); setSent(true)
          }}
        >
          <select value={placeId} onChange={e => setPlaceId(e.target.value)} className={fieldClass}>
            {db.places.map(p => <option key={p.place_id} value={p.place_id}>{p.name}</option>)}
            <option value=''>طريق عام خارج الأماكن المسجلة</option>
          </select>
          <textarea rows={3} placeholder='وصف العائق ومكانه التقريبي' value={desc} onChange={e => { setDesc(e.target.value); setSent(false) }} className={fieldClass} required />
          <Button type='submit'>إرسال البلاغ</Button>
          {sent && <p className='text-[13px] text-primary'>تم تسجيل العائق وإظهاره للمستخدمين</p>}
        </form>
      </aside>
    </div>
  )
}
