import { Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

const MAX = 1000

export function MessageSpeaker({ text, onChange, speak }) {
  return (
    <div className='grid gap-3 border-t border-[#172B2C]/10 pt-6'>
      <Field>
        <FieldLabel htmlFor='tool-card-text' className='text-[15px] font-semibold text-[#172B2C]'>رسالتك</FieldLabel>
        <Textarea
          id='tool-card-text'
          rows={3}
          maxLength={MAX}
          placeholder='اكتب ما تريد قوله هنا'
          value={text}
          onChange={e => onChange(e.target.value)}
          className='min-h-32 px-4 py-3 text-[24px] font-medium leading-[1.6] placeholder:text-[17px] placeholder:font-normal'
        />
      </Field>
      <Button type='button' size='lg' onClick={() => speak(text.trim())} disabled={!text.trim()} className='w-full sm:w-auto sm:justify-self-start'>
        <Volume2 className='size-[18px]' aria-hidden='true' /> نطق الرسالة
      </Button>
    </div>
  )
}
