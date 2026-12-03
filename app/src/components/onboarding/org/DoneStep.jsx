import { CheckCircle2, RefreshCw } from 'lucide-react'
import { Alert, Loader } from '@/components/kit'
import { Button } from '@/components/ui/button'

// Final screen: the account exists; shows the upload/submit progress and lets the person retry failures
export function DoneStep({ name, summary, approvalNote, finalize }) {
  const { status, failures, submitted, retry } = finalize
  return (
    <div className='grid justify-items-center gap-4 py-6 text-center'>
      <div className='flex size-14 items-center justify-center rounded-full bg-[#E3EFEF] text-[#174B4E]'>
        <CheckCircle2 className='size-8' strokeWidth={1.75} />
      </div>
      <div>
        <h1 className='text-[26px] font-semibold leading-[1.35] text-[#172B2C] sm:text-[30px]'>تم إنشاء حسابك</h1>
        <p className='mt-2 max-w-md text-[16px] leading-[1.7] text-[#595959]'>تم تسجيل «{name}». {summary}</p>
      </div>

      {status === 'working' && (
        <p role='status' aria-live='polite' className='flex items-center gap-2 text-[15px] text-[#595959]'>
          <Loader size='sm' className='text-[#174B4E]' label='جاري رفع الملفات' />
          جاري رفع الشعار والمستندات وإرسالها للمراجعة…
        </p>
      )}

      {status === 'partial' && (
        <Alert
          tone='warning'
          title='لم تكتمل بعض الخطوات'
          className='w-full text-start'
          action={(
            <Button type='button' size='sm' variant='outline' onClick={retry}>
              <RefreshCw className='size-3.5' aria-hidden='true' />
              إعادة المحاولة
            </Button>
          )}
        >
          <ul className='grid gap-1'>
            {failures.map(f => <li key={f.key}><strong>{f.label}:</strong> {f.message}</li>)}
          </ul>
          <p className='mt-1'>يمكنك أيضاً إكمالها لاحقاً من إعدادات الحساب.</p>
        </Alert>
      )}

      {status === 'done' && submitted && (
        <Alert tone='info' className='w-full text-start'>{approvalNote}</Alert>
      )}
    </div>
  )
}
