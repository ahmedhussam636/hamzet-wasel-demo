import { Alert } from '@/components/kit'
import { SelfieCameraCapture } from '@/components/onboarding-widgets'
import { StepHeading } from './step-heading'

// Step 8: face photo from the camera (or an uploaded picture)
export function StepSelfie({ value, onChange }) {
  return (
    <div className='grid gap-4'>
      <StepHeading title='صورة للتحقق من وجهك'>نحتاج إلى صورة واضحة للتأكد من هويتك واستكمال إجراءات التحقق.</StepHeading>
      <SelfieCameraCapture value={value} onChange={onChange} />
      <Alert tone='info'>تُستخدم صورتك للتحقق من هويتك فقط، ويتم التعامل معها بسرية تامة.</Alert>
    </div>
  )
}
