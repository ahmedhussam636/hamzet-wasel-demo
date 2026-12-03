import { Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { dangerOutline } from './utils'

// Where the declared needs live, with the action that changes it
export function ConsentPanel({ granted, hasNeeds, busy, onGrant, onWithdraw }) {
  return (
    <div role='status' className='flex flex-wrap items-start justify-between gap-4 rounded-xl bg-[#FAF6F2] p-4 sm:p-5'>
      <div className='flex min-w-0 flex-1 basis-72 items-start gap-3'>
        <Lock className='mt-1 size-[18px] shrink-0 text-[#C8401A]' aria-hidden='true' />
        <div className='min-w-0'>
          <p className='text-[15px] font-semibold text-[#172B2C]'>{granted ? 'محفوظة بموافقتك المنفصلة' : 'محفوظة على هذا الجهاز فقط'}</p>
          <p className='mt-1 max-w-[56ch] text-[14px] leading-[1.7] text-[#595959]'>
            {granted
              ? 'نستخدم بيانات احتياجك لتحسين مطابقة الوظائف فقط، ولا تظهر لأي شركة.'
              : 'لم نحفظ بيانات احتياجك على الخادم، وتبقى تخصيصاتك على هذا الجهاز فقط. احفظها في حسابك لنرتب الوظائف حسبها.'}
          </p>
        </div>
      </div>
      {granted ? (
        <Button variant='outline' className={`h-10 px-4 ${dangerOutline}`} disabled={busy} onClick={onWithdraw}>
          سحب الموافقة
        </Button>
      ) : (
        <Button className='h-10 px-4' loading={busy} disabled={!hasNeeds} onClick={onGrant}>
          أوافق على حفظها في حسابي
        </Button>
      )}
    </div>
  )
}
