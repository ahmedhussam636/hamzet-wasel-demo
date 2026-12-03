import { useEffect, useRef, useState } from 'react'
import { Captions, Mic, MicOff } from 'lucide-react'
import { cardClass } from '@/components/kit'
import { Button } from '@/components/ui/button'
import { ToolHeader } from './tool-header'

const getRecognition = () => (typeof window === 'undefined' ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null)

// Live speech-to-text in the browser (Web Speech API); nothing is sent to our backend
export function LiveTranscription() {
  const [listening, setListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [status, setStatus] = useState('')
  const recRef = useRef(null)

  // Stop the microphone when leaving the page
  useEffect(() => () => {
    const rec = recRef.current
    if (rec) { rec.onend = null; rec.onerror = null; rec.onresult = null; try { rec.stop() } catch { /* already stopped */ } }
  }, [])

  const toggle = () => {
    if (listening) {
      recRef.current?.stop()
      setListening(false)
      setStatus('')
      return
    }
    const SR = getRecognition()
    if (!SR) {
      setStatus('متصفحك لا يدعم التفريغ الصوتي المباشر. جرّب متصفح Chrome أو Edge.')
      return
    }
    const rec = new SR()
    rec.lang = 'ar-EG'
    rec.continuous = true
    rec.interimResults = true
    rec.onresult = e => setTranscript(Array.from(e.results).map(r => r[0].transcript).join(' '))
    rec.onerror = () => { setStatus('تعذّر الوصول إلى الميكروفون. اسمح للمتصفح باستخدامه ثم اضغط «بدء التفريغ الصوتي» مرة أخرى.'); setListening(false) }
    rec.onend = () => setListening(false)
    recRef.current = rec
    try {
      rec.start()
      setStatus('جارٍ الاستماع باللغة العربية')
      setListening(true)
    } catch {
      setStatus('تعذّر بدء الاستماع. حاول مرة أخرى.')
    }
  }

  return (
    <section aria-labelledby='tool-stt' className={`${cardClass} grid gap-6 p-5 sm:p-6`}>
      <ToolHeader
        id='tool-stt'
        icon={Captions}
        title='التفريغ الصوتي الفوري'
        purpose='يحوّل كلام من أمامك إلى نص مقروء، لمن لديهم صمم أو ضعف في السمع'
      />

      <div className='flex flex-wrap items-center gap-3'>
        <Button type='button' size='lg' variant={listening ? 'destructive' : 'default'} onClick={toggle}>
          {listening
            ? <><MicOff className='size-[18px]' aria-hidden='true' /> إيقاف الاستماع</>
            : <><Mic className='size-[18px]' aria-hidden='true' /> بدء التفريغ الصوتي</>}
        </Button>
        {transcript && <Button type='button' size='lg' variant='ghost' onClick={() => setTranscript('')}>مسح النص</Button>}
      </div>

      <div className='grid gap-2'>
        <div className='flex min-h-6 items-center gap-2 text-[14px] text-[#595959]' aria-live='polite'>
          {listening && <span className='size-2 shrink-0 rounded-full bg-[#D93E39]' aria-hidden='true' />}
          {status && <span>{status}</span>}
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
  )
}
