import { Lock } from 'lucide-react'
import { Checkbox, Chip } from '@/components/kit'
import { EMPLOYMENT_TYPES, WORK_ARRANGEMENTS } from '@/lib/constants'
import { headingClass, introClass, toggle } from './utils'

function ChipGroup({ legend, options, value, onChange }) {
  return (
    <fieldset>
      <legend className='mb-3 text-[15px] font-semibold text-[#172B2C]'>{legend}</legend>
      <div className='flex flex-wrap gap-2'>
        {Object.entries(options).map(([k, v]) => (
          <Chip key={k} pressed={value.includes(k)} onClick={() => onChange(toggle(value, k))}>{v}</Chip>
        ))}
      </div>
    </fieldset>
  )
}

// The work they want, then privacy. extraAcc holds accommodation keys.
export function StepWork({ form, set, neededAcc, otherAcc }) {
  return (
    <div className='grid gap-8'>
      <header>
        <h1 className={headingClass}>ما العمل الذي تبحث عنه؟</h1>
        <p className={introClass}>نرتب الوظائف حسب توافقها مع إجاباتك. يمكنك اختيار أكثر من إجابة.</p>
      </header>

      <ChipGroup legend='أين تفضّل أن تعمل؟' options={WORK_ARRANGEMENTS} value={form.workArr} onChange={v => set({ workArr: v })} />
      <ChipGroup legend='ما نوع الدوام المناسب لك؟' options={EMPLOYMENT_TYPES} value={form.empTypes} onChange={v => set({ empTypes: v })} />

      <fieldset>
        <legend className='text-[15px] font-semibold text-[#172B2C]'>تسهيلات أخرى تحتاجها</legend>
        {neededAcc.length > 0 && (
          <p className='mt-1 max-w-[60ch] text-[14px] leading-[1.6] text-[#595959]'>أضفنا تلقائياً ما يرتبط باحتياجاتك: {neededAcc.map(a => a.name).join('، ')}</p>
        )}
        <div className='mt-3 grid gap-3 sm:grid-cols-2'>
          {otherAcc.map(a => (
            <Checkbox
              key={a.key}
              id={`du-acc-${a.key}`}
              checked={form.extraAcc.includes(a.key)}
              onChange={() => set({ extraAcc: toggle(form.extraAcc, a.key) })}
              label={a.name}
            />
          ))}
        </div>
      </fieldset>

      <section aria-labelledby='privacy-title' className='grid gap-4 rounded-2xl bg-[#FAF6F2] p-5'>
        <h2 id='privacy-title' className='flex items-center gap-2 text-[15px] font-semibold text-[#172B2C]'>
          <Lock className='size-4 text-[#C8401A]' aria-hidden='true' />
          الخصوصية
        </h2>
        <Checkbox
          id='du-consent'
          checked={form.consentNeeds}
          onChange={v => set({ consentNeeds: v })}
          label='أوافق على حفظ احتياجاتي لتحسين ترشيح الوظائف، ولا تظهر لأي شركة إلا إذا اخترت مشاركتها عند التقديم'
        />
        <Checkbox
          id='du-terms'
          checked={form.agreedTerms}
          onChange={v => set({ agreedTerms: v })}
          label='أوافق على شروط الاستخدام وسياسة الخصوصية وحماية البيانات'
        />
      </section>
    </div>
  )
}
