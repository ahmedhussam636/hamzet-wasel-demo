import { Phone } from 'lucide-react'
import { sos } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { cn } from '@/lib/utils'
import { ContactForm } from './contact-form'
import { ContactRow } from './contact-row'

// Emergency contacts: GET/POST /sos/contacts, DELETE /sos/contacts/{id}
export function ContactsSection({ state }) {
  const { run, isPending } = useAction()

  const remove = async contact => {
    if (isPending(contact.id)) return
    const res = await run(contact.id, () => sos.deleteContact(contact.id), { success: 'تم حذف جهة الاتصال' })
    if (res.ok) state.setData(list => (list || []).filter(c => c.id !== contact.id))
  }

  return (
    <section className={cn(cardClass, 'grid gap-5 p-5 sm:p-6')} aria-labelledby='sos-contacts-title'>
      <div className='flex items-center gap-3'>
        <span className='flex size-11 items-center justify-center rounded-xl bg-[#E3EFEF] text-[#174B4E]'>
          <Phone className='size-5' aria-hidden='true' />
        </span>
        <div>
          <h2 id='sos-contacts-title' className='text-[20px] font-semibold text-[#172B2C]'>جهات اتصال الطوارئ</h2>
          <p className='text-[14px] text-[#595959]'>الأشخاص الذين يصلهم نداء الاستغاثة</p>
        </div>
      </div>

      <ContactForm onAdded={state.reload} />

      <AsyncState state={state} rows={2} empty='لم تُضف جهات اتصال طوارئ بعد' loadingLabel='جاري تحميل جهات الاتصال'>
        {contacts => (
          <ul className='grid gap-2.5'>
            {contacts.map(c => <ContactRow key={c.id} contact={c} deleting={isPending(c.id)} onDelete={remove} />)}
          </ul>
        )}
      </AsyncState>
    </section>
  )
}
