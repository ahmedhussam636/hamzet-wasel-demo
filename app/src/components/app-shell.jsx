import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  Briefcase, Building2, FileText, HandHelping, Home, LogOut, MapPin,
  MoreHorizontal, RotateCcw, Search, Settings, Shield, Sparkles, Volume2, VolumeX,
} from 'lucide-react'
import Logo from '@/components/shadcn-studio/logo'
import { PopUp, ProgressBar } from '@/components/kit'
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
    { to: '/tools', label: 'الأدوات', icon: Sparkles },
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
  ],
}
const ROLE = { disabled_user: 'صاحب إعاقة', volunteer: 'متطوع', company: 'شركة', association: 'جمعية', admin: 'أدمن' }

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

  return (
    <div className='min-h-screen bg-white'>
      {/* LinkedIn-style Top Bar */}
      <header className='sticky top-0 z-20 border-b border-[#172B2C]/14 bg-white/95 backdrop-blur-xs'>
        <div className='mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6'>
          <div className='flex flex-1 items-center gap-4 md:flex-initial'>
            <Logo />
            <div className='relative w-full max-w-[240px]'>
              <Search className='pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-[#595959]' strokeWidth={1.6} />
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
                      ? 'border-[#174B4E] font-semibold text-[#174B4E]'
                      : 'border-transparent text-[#595959] hover:text-[#172B2C]',
                  )}
                >
                  <Icon className='size-[18px]' strokeWidth={1.7} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>

          <div className='flex items-center gap-1.5'>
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
              <RotateCcw className='size-[18px]' strokeWidth={1.6} />
            </button>
            <button
              type='button'
              onClick={signOut}
              title='تسجيل الخروج'
              aria-label='تسجيل الخروج'
              className='rounded-lg p-2 text-[#595959] hover:bg-[#D93E39]/10 hover:text-[#D93E39] transition-colors'
            >
              <LogOut className='size-[18px] -scale-x-100' strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {/* Shell Body: Profile Rail + Main Content */}
      <div className='mx-auto grid max-w-[1280px] gap-6 px-4 py-6 pb-24 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)]'>
        <aside className='hidden h-fit overflow-hidden rounded-2xl border border-[#172B2C]/14 bg-[#F5E8DF4D] shadow-[0_1px_3px_rgba(23,43,44,0.03)] lg:sticky lg:top-22 lg:block' aria-label='بطاقة الحساب'>
          <div className='h-14 bg-[#174B4E]' />
          <div className='px-4 pb-5 text-center'>
            <div className='mx-auto -mt-7 flex size-14 items-center justify-center rounded-full border-2 border-white bg-[#E3EFEF] text-lg font-semibold text-[#174B4E] shadow-xs'>
              {me.display_name.slice(0, 1)}
            </div>
            <p className='mt-2 text-[16px] font-semibold text-[#172B2C]'>{me.display_name}</p>
            <p className='text-[13px] text-[#595959]'>{ROLE[me.role]} · {me.city}</p>

            {me.role === 'disabled_user' && (
              <div className='mt-4 border-t border-[#172B2C]/12 pt-3 text-start'>
                <ProgressBar label='اكتمال ملف المطابقة' value={profilePct} />
              </div>
            )}

            <div className='mt-4 grid gap-2 border-t border-[#172B2C]/12 pt-3 text-start text-[13px]'>
              {me.role === 'disabled_user' && (
                <>
                  <div className='flex justify-between'>
                    <span className='text-[#595959]'>طلبات التوظيف</span>
                    <span className='font-semibold tabular-nums text-[#172B2C]'>{db.applications.filter(a => a.applicant_id === me.user_id).length}</span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-[#595959]'>طلبات المساعدة</span>
                    <span className='font-semibold tabular-nums text-[#172B2C]'>{db.helpRequests.filter(r => r.requester_id === me.user_id).length}</span>
                  </div>
                  <NavLink to='/settings' className='mt-2 block rounded-lg border border-[#172B2C]/16 bg-white py-1.5 text-center text-[13px] font-medium text-[#174B4E] hover:border-[#174B4E] hover:bg-[#E3EFEF]/50 transition-colors'>
                    تعديل ملف المطابقة
                  </NavLink>
                </>
              )}
              {me.role === 'volunteer' && (
                <div className='flex justify-between'>
                  <span className='text-[#595959]'>عروضك المرسلة</span>
                  <span className='font-semibold tabular-nums text-[#172B2C]'>{db.offers.filter(o => o.volunteer_id === me.user_id).length}</span>
                </div>
              )}
              {(me.role === 'company' || me.role === 'association') && (
                <div className='flex justify-between'>
                  <span className='text-[#595959]'>المدينة</span>
                  <span className='font-semibold text-[#172B2C]'>{me.city}</span>
                </div>
              )}
            </div>
          </div>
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
            className='enter fixed bottom-20 end-3 z-10 min-w-[180px] rounded-2xl border border-[#172B2C]/14 bg-white p-2 shadow-xl'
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
                  <Icon className='size-4' strokeWidth={1.7} />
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
                'flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] transition-colors',
                isActive ? 'font-semibold text-[#174B4E]' : 'text-[#595959]',
              )}
            >
              <Icon className='size-[18px]' strokeWidth={1.7} />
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
            <MoreHorizontal className='size-[18px]' strokeWidth={1.7} />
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
