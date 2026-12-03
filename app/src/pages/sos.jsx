import { sos } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items } from '@/lib/api/normalize'
import { PageHeader } from '@/components/kit'
import { AlertHistory } from '@/components/sos/alert-history'
import { ContactsSection } from '@/components/sos/contacts-section'
import { SosAlertForm } from '@/components/sos/sos-alert-form'
import { toAlert, toContact } from '@/components/sos/utils'

export default function Sos() {
  const contactsState = useAsync(async () => items(await sos.contacts()).map(toContact), [])
  const alertsState = useAsync(async () => items(await sos.myAlerts()).map(toAlert), [])
  const hasContacts = contactsState.data === undefined ? undefined : contactsState.data.length > 0

  return (
    <div className='grid gap-8'>
      <PageHeader title='نداء الطوارئ (SOS)' description='إرسال تنبيه فوري لجهات اتصالك الموثوقة مع موقعك الجغرافي' />

      <div className='grid items-start gap-6 lg:grid-cols-2'>
        <SosAlertForm hasContacts={hasContacts} onSent={alertsState.reload} />
        <ContactsSection state={contactsState} />
      </div>

      <AlertHistory state={alertsState} />
    </div>
  )
}
