import { Volume2 } from 'lucide-react'
import { assist } from '@/lib/api/endpoints'
import { useAction } from '@/lib/async'
import { AsyncState } from '@/components/async-state'
import { cardClass } from '@/components/kit'
import { CustomPhraseForm } from './custom-phrase-form'
import { CustomPhraseRow } from './custom-phrase-row'
import { MessageSpeaker } from './message-speaker'
import { PhraseButton } from './phrase-button'
import { ToolHeader } from './tool-header'
import { BUILT_IN_PHRASES, toPhrase } from './utils'

// Two-way communication cards with text to speech (speech is client-side).
// Saved phrases: GET/POST /tools/phrases, DELETE /tools/phrases/{id}
export function CommunicationCards({ phrasesState, cardText, setCardText, speak }) {
  const { run, isPending } = useAction()
  const pickPhrase = text => { setCardText(text); speak(text) }
  const saved = phrasesState.data || []

  const remove = async phrase => {
    if (isPending(phrase.id)) return
    const res = await run(phrase.id, () => assist.deletePhrase(phrase.id), { success: 'تم حذف العبارة' })
    if (res.ok) phrasesState.setData(list => (list || []).filter(p => p.id !== phrase.id))
  }

  const added = data => {
    const phrase = data ? toPhrase(data, saved.length) : null
    if (phrase?.text) phrasesState.setData(list => [...(list || []), phrase])
    else phrasesState.reload()
  }

  return (
    <section aria-labelledby='tool-cards' className={`${cardClass} grid gap-6 p-5 sm:p-6`}>
      <ToolHeader
        id='tool-cards'
        icon={Volume2}
        title='بطاقات التواصل'
        purpose='اختر عبارة جاهزة أو اكتب رسالتك، فتظهر بخط كبير وتُنطق للطرف الآخر'
      />

      <div>
        <p className='text-[15px] font-semibold text-[#172B2C]'>عبارات جاهزة</p>
        <p className='mt-1 text-[14px] text-[#595959]'>الضغط على العبارة ينطقها فوراً.</p>
        <ul className='mt-3 grid gap-2'>
          {BUILT_IN_PHRASES.map(p => <li key={p}><PhraseButton text={p} active={cardText === p} onPick={pickPhrase} /></li>)}
        </ul>

        <p className='mt-5 text-[15px] font-semibold text-[#172B2C]'>عباراتك المحفوظة</p>
        <div className='mt-3'>
          <AsyncState state={phrasesState} rows={1} loadingLabel='جاري تحميل عباراتك' empty='لم تحفظ عبارات بعد. أضف عبارة تستخدمها كثيراً لتجدها هنا'>
            {list => (
              <ul className='grid gap-2'>
                {list.map(p => (
                  <CustomPhraseRow key={p.id} phrase={p} active={cardText === p.text} deleting={isPending(p.id)} onPick={pickPhrase} onDelete={remove} />
                ))}
              </ul>
            )}
          </AsyncState>
        </div>

        <CustomPhraseForm count={saved.length} existing={saved.map(p => p.text)} onAdded={added} />
      </div>

      <MessageSpeaker text={cardText} onChange={setCardText} speak={speak} />
    </section>
  )
}
