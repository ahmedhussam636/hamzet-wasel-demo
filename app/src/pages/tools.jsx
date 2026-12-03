import { useState } from 'react'
import { useA11y } from '@/lib/accessibility'
import { assist } from '@/lib/api/endpoints'
import { useAsync } from '@/lib/async'
import { items } from '@/lib/api/normalize'
import { PageHeader } from '@/components/kit'
import { CommunicationCards } from '@/components/tools/communication-cards'
import { LiveTranscription } from '@/components/tools/live-transcription'
import { SosShortcut } from '@/components/tools/sos-shortcut'
import { toPhrase } from '@/components/tools/utils'

export default function Tools() {
  const { speak } = useA11y()
  const [cardText, setCardText] = useState('')
  const phrasesState = useAsync(async () => items(await assist.phrases()).map(toPhrase).filter(p => p.text), [])

  return (
    <div className='grid gap-8'>
      <PageHeader
        title='الأدوات المساعدة'
        description='أداتان للتواصل وجهاً لوجه: عبارات تُكبَّر وتُنطق بصوت مسموع للطرف الآخر، وكلام يتحول إلى نص مقروء فور قوله'
      />

      <div className='grid items-start gap-6 lg:grid-cols-2'>
        <CommunicationCards phrasesState={phrasesState} cardText={cardText} setCardText={setCardText} speak={speak} />
        <LiveTranscription />
      </div>

      <SosShortcut />
    </div>
  )
}
