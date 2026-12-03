import { Check, Lock } from 'lucide-react'
import { Checkbox } from '@/components/kit'
import { cn } from '@/lib/utils'
import { NEEDS } from './constants'
import { DisplayPreview, SettingRow } from './display-preview'
import { headingClass, introClass, toggle } from './utils'

function NeedCard({ item, selected, onToggle }) {
  const Icon = item.icon
  return (
    <button
      type='button'
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        'flex min-h-[80px] w-full items-center gap-4 rounded-2xl border bg-white p-4 text-start transition-colors sm:px-5',
        selected ? 'border-[#174B4E] bg-[#F4F9F9] ring-1 ring-[#174B4E]' : 'border-[#172B2C]/14 hover:border-[#174B4E]/50',
      )}
    >
      <span className={cn('flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors', selected ? 'bg-[#174B4E] text-white' : 'bg-[#E3EFEF] text-[#174B4E]')}>
        <Icon className='size-5' aria-hidden='true' />
      </span>
      <span className='min-w-0 flex-1'>
        <span className='block text-[17px] font-semibold text-[#172B2C]'>{item.label}</span>
        <span className='mt-0.5 block text-[14px] leading-[1.6] text-[#595959]'>{item.desc}</span>
      </span>
      <span
        aria-hidden='true'
        className={cn('flex size-6 shrink-0 items-center justify-center rounded-md border-2 transition-colors', selected ? 'border-[#174B4E] bg-[#174B4E] text-white' : 'border-[#172B2C]/30 bg-white')}
      >
        {selected && <Check className='size-4' strokeWidth={2.8} />}
      </span>
    </button>
  )
}

// Needs, with a live preview of the display they produce
export function StepNeeds({ form, onNeedsChange, set, preset, neededAcc }) {
  return (
    <div className='grid gap-8'>
      <header>
        <h1 className={headingClass}>ما الذي يسهّل عليك استخدام المنصة؟</h1>
        <p className={introClass}>اختر كل ما ينطبق عليك. نغيّر طريقة العرض فوراً، ونقدّم لك الوظائف التي توفر التسهيلات المناسبة.</p>
      </header>

      <fieldset className='grid gap-3'>
        <legend className='sr-only'>الاحتياجات</legend>
        {NEEDS.map(item => (
          <NeedCard key={item.id} item={item} selected={form.needTypes.includes(item.id)} onToggle={() => onNeedsChange(toggle(form.needTypes, item.id))} />
        ))}
      </fieldset>

      <section aria-labelledby='preview-title' className='grid gap-4'>
        <h2 id='preview-title' className='text-[17px] font-semibold text-[#172B2C]'>هكذا ستظهر لك الوظائف</h2>
        <div className='grid items-start gap-5 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]'>
          <DisplayPreview preset={preset} needed={neededAcc} />
          <dl aria-live='polite'>
            <SettingRow label='حجم الخط' value={`${preset.fontSize} بكسل`} on={preset.fontSize > 16} />
            <SettingRow label='التباين' value={preset.highContrast ? 'عالٍ' : 'قياسي'} on={preset.highContrast} />
            <SettingRow label='الأزرار' value={preset.largeTargets ? 'أكبر للمس' : 'قياسية'} on={preset.largeTargets} />
            <SettingRow label='تسهيلات نبحث عنها' value={neededAcc.length ? `${neededAcc.length}` : 'لا شيء بعد'} on={neededAcc.length > 0} />
          </dl>
        </div>
      </section>

      <div className='grid gap-4 border-t border-[#172B2C]/10 pt-6'>
        <Checkbox id='du-manual' checked={form.manualMode} onChange={v => set({ manualMode: v })} label='أفضّل إبقاء العرض القياسي وضبطه بنفسي من زر «الإتاحة»' />
        <p className='flex items-start gap-2 text-[14px] leading-[1.6] text-[#595959]'>
          <Lock className='mt-0.5 size-4 shrink-0 text-[#C8401A]' aria-hidden='true' />
          احتياجاتك لا تظهر لأي شركة إلا إذا اخترت مشاركتها عند التقديم على وظيفة.
        </p>
      </div>
    </div>
  )
}
