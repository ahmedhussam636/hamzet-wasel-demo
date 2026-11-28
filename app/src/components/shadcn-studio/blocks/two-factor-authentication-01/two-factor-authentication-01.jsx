import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

import Logo from '@/components/shadcn-studio/logo'
import TwoFactorAuthenticationForm from '@/components/shadcn-studio/blocks/two-factor-authentication-01/two-factor-authentication-form'

const TwoFactorAuthentication = () => {
  return (
    <div className='relative flex h-auto min-h-screen items-center justify-center overflow-x-hidden bg-white px-4 py-10 sm:px-6 lg:px-8'>
      <Card className='enter z-1 w-full gap-6 overflow-clip border border-[#172B2C]/14 bg-[#F5E8DF4D] py-6 shadow-sm ring-0 sm:max-w-md'>
        <CardHeader className='px-6'>
          <Logo stacked />
        </CardHeader>

        <CardContent className='space-y-6 px-6'>
          <div>
            <CardTitle className='mb-2 text-2xl font-medium'>التحقق بخطوتين</CardTitle>
            <CardDescription className='text-[15px] leading-relaxed'>
              أدخل الرمز المكون من 6 أرقام من تطبيق المصادقة أو الرسالة المرسلة إلى بريدك
            </CardDescription>
          </div>

          <TwoFactorAuthenticationForm />
        </CardContent>
      </Card>
    </div>
  )
}

export default TwoFactorAuthentication
