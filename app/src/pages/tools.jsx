import { useRef, useState } from 'react'
import { Mic, MicOff, Volume2 } from 'lucide-react'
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
      return
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) {
      setSttStatus('المتصفح الحالي لا يدعم التفريغ المباشر — تم تشغيل نص توضيحي:')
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
    rec.onerror = () => { setSttStatus('تعذر الوصول للميكروفون'); setListening(false) }
    rec.onend = () => setListening(false)
    recRef.current = rec
    rec.start()
    setSttStatus('جاري الاستماع باللغة العربية...')
    setListening(true)
  }

  return (
    <div className='grid gap-8'>
      <PageHeader title='الأدوات المساعدة' description='بطاقات التواصل ثنائية الاتجاه مع النطق الصوتي، والتفريغ الصوتي الفوري على الويب' />

      <div className='grid gap-6 lg:grid-cols-2'>
        {/* Two-way Communication Cards + TTS */}
        <section className={`${cardClass} grid content-start gap-4 p-6`}>
          <h2 className='text-lg font-medium'>بطاقات التواصل ثنائية الاتجاه (TTS)</h2>
          <p className='text-[14px] text-muted-foreground'>اختر عبارة جاهزة أو اكتب رسالتك لتكبيرها ونطقها صوتياً للطرف الآخر</p>

          <div className='flex flex-wrap gap-2'>
            {PHRASES.map(p => (
              <button
                key={p} type='button'
                onClick={() => { setCardText(p); speak(p) }}
                className='rounded-lg border border-[#172B2C]/16 bg-white px-3 py-1.5 text-[14px] text-[#172B2C] hover:border-[#174B4E]/50 hover:bg-[#E3EFEF]/50 transition-colors'
              >
                {p}
              </button>
            ))}
          </div>

          <div className='grid gap-2'>
            <textarea rows={3} placeholder='اكتب ما تريد قوله هنا' value={cardText} onChange={e => setCardText(e.target.value)} className={cn(fieldClass, 'text-lg')} />
            <Button type='button' onClick={() => speak(cardText)} disabled={!cardText.trim()} className='gap-2'>
              <Volume2 className='size-4' /> نطق النص صوتياً
            </Button>
          </div>
        </section>

        {/* Live Web Transcription */}
        <section className={`${cardClass} grid content-start gap-4 p-6`}>
          <h2 className='text-lg font-medium'>التفريغ الصوتي الفوري (Speech-to-Text)</h2>
          <p className='text-[14px] text-muted-foreground'>تحويل الكلام المباشر إلى نص مقروء للصم وضعاف السمع</p>

          <div className='flex gap-3'>
            <Button type='button' variant={listening ? 'destructive' : 'default'} onClick={toggleMic} className='gap-2'>
              {listening ? <><MicOff className='size-4' /> إيقاف الاستماع</> : <><Mic className='size-4' /> بدء التفريغ الصوتي</>}
            </Button>
            {transcript && <Button type='button' variant='outline' onClick={() => setTranscript('')}>مسح النص</Button>}
          </div>

          {sttStatus && <p className='text-[13px] text-muted-foreground'>{sttStatus}</p>}
          <div className='min-h-36 rounded-xl border border-[#172B2C]/14 bg-white p-4 text-lg leading-relaxed text-[#172B2C]' aria-live='polite'>
            {transcript || <span className='text-[#595959]'>سيظهر النص المفرغ هنا فور بدء التحدث...</span>}
          </div>
        </section>
      </div>
    </div>
  )
}
