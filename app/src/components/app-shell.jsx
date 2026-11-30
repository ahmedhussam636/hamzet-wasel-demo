import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Briefcase, Building2, FileText, HandHelping, Home, LogOut, MapPin,
  MoreHorizontal, RotateCcw, Search, Settings, Shield, Volume2, Wrench, VolumeX,
} from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { PopUp, ProgressBar, UserAvatar } from '@/components/kit'
import { useToast } from '@/components/toast'
import { Button } from '@/components/ui/button'
import { useA11y } from '@/lib/accessibility'
import { useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const NAV = {
  disabled_user: [
    { to: '/jobs', label: 'الرئيسية', icon: Home },
    { to: '/applications', label: 'طلباتي', icon: FileText },
    { to: '/help', label: 'المساعدة', icon: HandHelping },
    { to: '/directory', label: 'الجمعيات', icon: Building2 },
    { to: '/tools', label: 'الأدوات', icon: Wrench },
    { to: '/places', label: 'الأماكن', icon: MapPin },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  volunteer: [
    { to: '/volunteer', label: 'الرئيسية', icon: Home },
    { to: '/places', label: 'الأماكن', icon: MapPin },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  company: [
    { to: '/company', label: 'الرئيسية', icon: Briefcase },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  association: [
    { to: '/association', label: 'الرئيسية', icon: Building2 },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
  admin: [
    { to: '/admin', label: 'الرئيسية', icon: Shield },
    { to: '/places', label: 'الأماكن', icon: MapPin },
    { to: '/settings', label: 'الإعدادات', icon: Settings },
  ],
}

export default function AppShell() {
  const { db, me, searchQuery, setSearchQuery, signOut, reset } = useStore()
  const { prefs, toggleScreenReader } = useA11y()
  const { toast } = useToast()
  const [confirmReset, setConfirmReset] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const location = useLocation()
  const items = NAV[me.role] || []
  const hasMore = items.length > 5
  const primaryMobile = hasMore ? items.slice(0, 4) : items
  const extraMobile = hasMore ? items.slice(4) : []
  const extraActive = extraMobile.some(i => location.pathname === i.to)

  const profile = db.seekerProfiles[me.user_id]
  const profilePct = profile
    ? [profile.need_types.length > 0, profile.work_arrangements.length > 0, profile.employment_types.length > 0, profile.skills.length > 0].filter(Boolean).length * 25
    : 100

  const myOrg = db.organizations.find(o => o.owner_user_id === me.user_id)
  const orgJobIds = myOrg ? db.jobs.filter(j => j.organization_id === myOrg.organization_id).map(j => j.job_id) : []
  const SHORTCUTS = {
    disabled_user: [
      { to: '/applications', label: 'طلبات التوظيف', count: db.applications.filter(a => a.applicant_id === me.user_id).length },
      { to: '/help', label: 'طلبات المساعدة', count: db.helpRequests.filter(r => r.requester_id === me.user_id).length },
      { to: '/tools', label: 'أدوات التواصل' },
    ],
    volunteer: [
      { to: '/volunteer', label: 'عروضك المرسلة', count: db.offers.filter(o => o.volunteer_id === me.user_id).length },
      { to: '/places', label: 'الأماكن المهيأة' },
    ],
    company: [
      { to: '/company', label: 'وظائفك المنشورة', count: orgJobIds.length },
      { to: '/company', label: 'طلبات جديدة', count: db.applications.filter(a => orgJobIds.includes(a.job_id) && a.status === 'submitted').length, attention: true },
    ],
    association: [
      { to: '/association', label: 'ما تعرضه في الدليل', count: myOrg ? db.directoryItems.filter(i => i.organization_id === myOrg.organization_id).length : 0 },
      { to: '/association', label: 'استفسارات بانتظار ردك', count: myOrg ? db.inquiries.filter(i => i.organization_id === myOrg.organization_id && i.status !== 'replied').length : 0, attention: true },
    ],
    admin: [
      {
        to: '/admin',
        label: 'بانتظار قرارك',
        count: db.organizations.filter(o => o.approval_status === 'pending').length
          + Object.values(db.volunteers).filter(v => v.verification_status === 'pending').length
          + db.safetyReports.filter(r => r.status === 'open').length,
        attention: true,
      },
    ],
  }
  const shortcuts = [...(SHORTCUTS[me.role] || []), { to: '/settings', label: 'إعدادات الحساب' }]

  return (
    <div className='min-h-screen bg-white'>
      {/* LinkedIn-style Top Bar */}
      <header className='sticky top-0 z-20 border-b border-[#172B2C]/14 bg-white/95 backdrop-blur-xs'>
        <div className='mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-3 px-4 sm:gap-4 sm:px-6'>
          <div className='flex min-w-0 flex-1 items-center gap-3 sm:gap-4 md:flex-initial'>
            <Logo className='shrink-0 whitespace-nowrap' />
            <div className='relative w-full min-w-[96px] max-w-[240px]'>
              <Search className='pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-[#595959]' strokeWidth={1.75} />
              <input
                type='search'
                aria-label='بحث'
                placeholder='بحث'
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className='h-9 w-full rounded-lg border border-[#172B2C]/18 bg-[#F5E8DF4D] pe-3 ps-9 text-[14px] text-[#172B2C] placeholder:text-[#595959] focus:border-[#174B4E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#174B4E]/15 transition-colors'
              />
            </div>
          </div>

          <nav className='hidden h-full items-stretch gap-0.5 md:flex' aria-label='التنقل الرئيسي'>
            {items.map(item => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => cn(
                    'flex min-w-[68px] flex-col items-center justify-center gap-0.5 border-b-2 px-2.5 text-[12px] transition-colors',
                    isActive
                      ? 'border-[#E14A22] font-semibold text-[#174B4E]'
                      : 'border-transparent text-[#595959] hover:text-[#172B2C]',
                  )}
                >
                  <Icon className='size-[18px]' strokeWidth={1.75} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          <div className='flex shrink-0 items-center gap-1'>
            <button
              type='button'
              onClick={toggleScreenReader}
              aria-pressed={prefs.screenReader}
              aria-label={prefs.screenReader ? 'إيقاف قارئ الشاشة' : 'تشغيل قارئ الشاشة'}
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors',
                prefs.screenReader
                  ? 'border-[#174B4E]/30 bg-[#E3EFEF] text-[#174B4E]'
                  : 'border-[#172B2C]/16 bg-white text-[#595959] hover:bg-[#F5E8DF4D]',
              )}
            >
              {prefs.screenReader ? <Volume2 className='size-4' /> : <VolumeX className='size-4' />}
              <span className='hidden lg:inline'>{prefs.screenReader ? 'قارئ الشاشة: مفعّل' : 'قارئ الشاشة: متوقف'}</span>
            </button>

            <button
              type='button'
              onClick={() => setConfirmReset(true)}
              title='إعادة البيانات التجريبية'
              aria-label='إعادة البيانات التجريبية'
              className='rounded-lg p-2 text-[#595959] hover:bg-[#F5E8DF4D] hover:text-[#172B2C] transition-colors'
            >
              <RotateCcw className='size-[18px]' strokeWidth={1.75} />
            </button>
            <button
              type='button'
              onClick={signOut}
              title='تسجيل الخروج'
              aria-label='تسجيل الخروج'
              className='rounded-lg p-2 text-[#595959] hover:bg-[#D93E39]/10 hover:text-[#D93E39] transition-colors'
            >
              <LogOut className='size-[18px] -scale-x-100' strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Shell Body: Profile Rail + Main Content */}
      <div className='mx-auto grid max-w-[1280px] gap-6 px-4 py-6 pb-24 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)]'>
        <aside className='hidden h-fit rounded-2xl bg-[#FAF6F2] p-5 lg:sticky lg:top-22 lg:block' aria-label='بطاقة الحساب'>
          <NavLink to='/settings' className='group flex items-center gap-3 rounded-xl focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'>
            <UserAvatar user={me} size={48} />
            <span className='min-w-0'>
              <span className='block truncate text-[17px] font-semibold leading-[1.4] text-[#172B2C]'>{me.display_name}</span>
              <span className='block text-[13px] text-[#174B4E] group-hover:underline'>تعديل الحساب</span>
            </span>
          </NavLink>

          {profilePct < 100 && (
            <NavLink to='/settings' className='mt-5 block border-t border-[#172B2C]/10 pt-4'>
              <ProgressBar label='اكتمال ملف المطابقة' value={profilePct} />
              <span className='mt-2 block text-[13px] font-medium text-[#174B4E]'>أكمل ملفك لترتيب أدق للوظائف</span>
            </NavLink>
          )}

          <ul className='mt-4 grid gap-0.5 border-t border-[#172B2C]/10 pt-3'>
            {shortcuts.map(l => (
              <li key={l.label}>
                <NavLink
                  to={l.to}
                  className='flex min-h-10 items-center justify-between gap-3 rounded-lg px-2 text-[14px] text-[#172B2C] transition-colors hover:bg-white focus-visible:ring-3 focus-visible:ring-[#174B4E]/30'
                >
                  <span>{l.label}</span>
                  {l.count != null && <span className={cn('tabular-nums', l.attention && l.count > 0 ? 'font-semibold text-[#C8401A]' : 'text-[#595959]')}>{l.count}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>

        <main className='min-w-0'>
          <Outlet />
        </main>
      </div>

      {/* Mobile More Menu Popover */}
      {moreOpen && hasMore && (
        <div className='fixed inset-0 z-30 md:hidden'>
          <div className='fixed inset-0 bg-[#172B2C]/25' onClick={() => setMoreOpen(false)} aria-hidden='true' />
          <div
            role='menu'
            aria-label='المزيد من الصفحات'
            className='enter fixed bottom-20 end-3 z-10 min-w-[180px] rounded-2xl border border-[#172B2C]/14 bg-white p-2 shadow-[0_8px_24px_rgba(23,43,44,0.08)]'
          >
            {extraMobile.map(item => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMoreOpen(false)}
                  className={({ isActive }) => cn(
                    'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[14px] transition-colors',
                    isActive ? 'bg-[#E3EFEF] font-semibold text-[#174B4E]' : 'text-[#172B2C] hover:bg-[#F5E8DF4D]',
                  )}
                >
                  <Icon className='size-4' strokeWidth={1.75} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </div>
      )}

      {/* Mobile Sticky Bottom Tab Bar */}
      <nav className='fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch justify-around border-t border-[#172B2C]/14 bg-white px-1 md:hidden' aria-label='شريط التنقل السفلي'>
        {primaryMobile.map(item => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMoreOpen(false)}
              className={({ isActive }) => cn(
                'flex flex-1 flex-col items-center justify-center gap-0.5 border-t-2 text-[11px] transition-colors',
                isActive ? 'border-[#E14A22] font-semibold text-[#174B4E]' : 'border-transparent text-[#595959]',
              )}
            >
              <Icon className='size-[18px]' strokeWidth={1.75} />
              <span className='truncate'>{item.label}</span>
            </NavLink>
          )
        })}
        {hasMore && (
          <button
            type='button'
            aria-expanded={moreOpen}
            aria-label='المزيد من الصفحات'
            onClick={() => setMoreOpen(o => !o)}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors',
              moreOpen || extraActive ? 'font-semibold text-[#174B4E]' : 'text-[#595959]',
            )}
          >
            <MoreHorizontal className='size-[18px]' strokeWidth={1.75} />
            <span className='truncate'>المزيد</span>
          </button>
        )}
      </nav>

      {/* PopUp confirmation for resetting demo data */}
      <PopUp
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title='إعادة البيانات التجريبية؟'
        description='سيتم استرجاع جميع الطلبات والعروض والمنشورات إلى حالتها الافتراضية.'
        actions={
          <>
            <Button
              variant='destructive'
              onClick={() => {
                reset()
                setConfirmReset(false)
                toast('تمت إعادة البيانات التجريبية بنجاح', 'info')
              }}
            >
              تأكيد الإعادة
            </Button>
            <Button variant='outline' onClick={() => setConfirmReset(false)}>إلغاء</Button>
          </>
        }
      />
    </div>
  )
}
