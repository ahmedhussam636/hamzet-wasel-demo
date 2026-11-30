import { useRef, useState } from 'react'
import { Captions, Mic, MicOff, Volume2 } from 'lucide-react'
import { useA11y } from '@/lib/accessibility'
import { PageHeader, cardClass, fieldClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const PHRASES = [
  'مرحباً، أتواصل معك عبر بطاقات همزة وصل',
  'من فضلك تحدث بوضوح وببطء قليلاً',
  'هل يمكنك كتابة المطلوب هنا؟',
  'شكراً لك على المساعدة',
  'أحتاج التوجه إلى المدخل المهيأ أو المصعد',
]

function ToolHeader({ id, icon: Icon, title, purpose }) {
  return (
    <header className='flex items-start gap-3.5'>
      <span className='flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#E3EFEF] text-[#174B4E]'>
        <Icon className='size-5' aria-hidden='true' />
      </span>
      <div className='min-w-0'>
        <h2 id={id} className='text-[20px] font-semibold leading-[1.4] text-[#172B2C]'>{title}</h2>
        <p className='mt-1 text-[15px] leading-[1.7] text-[#595959]'>{purpose}</p>
      </div>
    </header>
  )
}

export default function Tools() {
  const { speak } = useA11y()
  const [cardText, setCardText] = useState('')
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [sttStatus, setSttStatus] = useState('')
  const recRef = useRef(null)

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop()
      setListening(false)
      setSttStatus('')
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setSttStatus('متصفحك لا يدعم التفريغ الصوتي المباشر، لذا نعرض لك نصاً توضيحياً.')
      setTranscript('مرحباً، الموعد في الدور الأرضي بجوار مكتب شؤون الطلاب.')
      return
    }
    const rec = new SR()
    rec.lang = 'ar-EG'
    rec.continuous = true
    rec.interimResults = true
    rec.onresult = e => {
      const txt = Array.from(e.results).map(r => r[0].transcript).join(' ')
      setTranscript(txt)
    }
    rec.onerror = () => { setSttStatus('تعذّر الوصول إلى الميكروفون. اسمح للمتصفح باستخدامه ثم اضغط «بدء التفريغ الصوتي» مرة أخرى.'); setListening(false) }
    rec.onend = () => setListening(false)
    recRef.current = rec
    rec.start()
    setSttStatus('جارٍ الاستماع باللغة العربية')
    setListening(true)
  }

  return (
    <div className='grid gap-8'>
      <PageHeader
        title='الأدوات المساعدة'
        description='أداتان للتواصل وجهاً لوجه: عبارات تُكبَّر وتُنطق بصوت مسموع للطرف الآخر، وكلام يتحول إلى نص مقروء فور قوله'
      />

      <div className='grid items-start gap-6 lg:grid-cols-2'>
        {/* Two-way communication cards with text to speech */}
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
              {PHRASES.map(p => (
                <li key={p}>
                  <button
                    type='button'
                    aria-pressed={cardText === p}
                    onClick={() => { setCardText(p); speak(p) }}
                    className={cn(
                      'flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-start text-[15px] leading-[1.6] transition-colors focus-visible:ring-3 focus-visible:ring-[#174B4E]/25',
                      cardText === p
                        ? 'border-[#174B4E] bg-[#F4F9F9] text-[#172B2C] ring-1 ring-[#174B4E]'
                        : 'border-[#172B2C]/14 bg-white text-[#172B2C] hover:border-[#174B4E]/50',
                    )}
                  >
                    <span>{p}</span>
                    <Volume2 className='size-4 shrink-0 text-[#174B4E]' aria-hidden='true' />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className='grid gap-3 border-t border-[#172B2C]/10 pt-6'>
            <label htmlFor='tool-card-text' className='text-[15px] font-semibold text-[#172B2C]'>رسالتك</label>
            <textarea
              id='tool-card-text'
              rows={3}
              placeholder='اكتب ما تريد قوله هنا'
              value={cardText}
              onChange={e => setCardText(e.target.value)}
              className={cn(fieldClass, 'min-h-32 px-4 py-3 text-[24px] font-medium leading-[1.6] placeholder:text-[17px] placeholder:font-normal')}
            />
            <Button type='button' size='lg' onClick={() => speak(cardText)} disabled={!cardText.trim()} className='w-full sm:w-auto sm:justify-self-start'>
              <Volume2 className='size-[18px]' aria-hidden='true' /> نطق الرسالة
            </Button>
          </div>
        </section>

        {/* Live web transcription */}
        <section aria-labelledby='tool-stt' className={`${cardClass} grid gap-6 p-5 sm:p-6`}>
          <ToolHeader
            id='tool-stt'
            icon={Captions}
            title='التفريغ الصوتي الفوري'
            purpose='يحوّل كلام من أمامك إلى نص مقروء، لمن لديهم صمم أو ضعف في السمع'
          />

          <div className='flex flex-wrap items-center gap-3'>
            <Button type='button' size='lg' variant={listening ? 'destructive' : 'default'} onClick={toggleMic}>
              {listening
                ? <><MicOff className='size-[18px]' aria-hidden='true' /> إيقاف الاستماع</>
                : <><Mic className='size-[18px]' aria-hidden='true' /> بدء التفريغ الصوتي</>}
            </Button>
            {transcript && <Button type='button' size='lg' variant='ghost' onClick={() => setTranscript('')}>مسح النص</Button>}
          </div>

          <div className='grid gap-2'>
            <div className='flex min-h-6 items-center gap-2 text-[14px] text-[#595959]' aria-live='polite'>
              {listening && <span className='size-2 shrink-0 rounded-full bg-[#D93E39]' aria-hidden='true' />}
              {sttStatus && <span>{sttStatus}</span>}
            </div>
            <div
              role='log'
              aria-live='polite'
              aria-label='النص المفرغ'
              className='min-h-48 rounded-xl border border-[#172B2C]/14 bg-white p-4 text-[22px] font-medium leading-[1.7] text-[#172B2C] sm:p-5'
            >
              {transcript || <span className='text-[17px] font-normal text-[#595959]'>سيظهر الكلام هنا نصاً فور بدء التحدث</span>}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
