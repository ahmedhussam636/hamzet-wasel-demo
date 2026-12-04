import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { WifiOff } from 'lucide-react'
import { AccessibilityProvider } from '@/lib/accessibility'
import { ThemeProvider } from '@/lib/theme'
import { StoreProvider, useStore } from '@/lib/store'
import { LookupsProvider } from '@/lib/lookups'
import { ToastProvider } from '@/components/toast'
import { FullScreenLoader } from '@/components/async-state'
import { Button } from '@/components/ui/button'
import Auth13 from '@/components/ui/auth-13'
import TwoFactorAuthentication from '@/components/shadcn-studio/blocks/two-factor-authentication-01/two-factor-authentication-01'
import AppShell from '@/components/app-shell'
import Register from '@/pages/register'
import ForgotPassword from '@/pages/forgot-password'
import SeekerJobs from '@/pages/seeker-jobs'
import SeekerApplications from '@/pages/seeker-applications'
import SeekerHelp from '@/pages/seeker-help'
import VolunteerRequests from '@/pages/volunteer-requests'
import CompanyJobs from '@/pages/company-jobs'
import { AssociationDashboard, Directory } from '@/pages/directory'
import Tools from '@/pages/tools'
import Places from '@/pages/places'
import Settings from '@/pages/settings'
import AdminDashboard from '@/pages/admin'
import Conversation from '@/pages/conversation'
import Notifications from '@/pages/notifications'
import Messages from '@/pages/messages'
import Shops from '@/pages/shops'
import ShopDashboard from '@/pages/shop-dashboard'
import Communities from '@/pages/communities'
import Sos from '@/pages/sos'
import Landing from '@/pages/landing'
import { HOME } from '@/lib/routes'

function Guard({ role, roles, children }) {
  const { me } = useStore()
  if (!me) return <Navigate to='/login' replace />
  const allowed = roles || (role ? [role] : null)
  if (allowed && !allowed.includes(me.role)) return <Navigate to={HOME[me.role] || '/login'} replace />
  return children
}

function Home() {
  const { me } = useStore()
  return <Navigate to={me ? (HOME[me.role] || '/settings') : '/login'} replace />
}

// While a saved session is resumed, nothing route-dependent renders
function SessionGate({ children }) {
  const { authStatus, retryRestore, signOut } = useStore()
  if (authStatus === 'restoring') return <FullScreenLoader label='جاري استعادة جلستك' />
  if (authStatus === 'offline') {
    return (
      <div className='flex min-h-screen items-center justify-center bg-surface p-6'>
        <div className='grid max-w-md justify-items-center gap-4 text-center'>
          <span className='flex size-14 items-center justify-center rounded-full bg-peach text-clay'>
            <WifiOff className='size-7' aria-hidden='true' />
          </span>
          <h1 className='text-[22px] font-semibold text-ink'>تعذر الاتصال بالخادم</h1>
          <p className='text-[15px] leading-[1.7] text-ink-muted'>تحقق من اتصالك بالإنترنت. قد يحتاج الخادم أيضاً إلى دقيقة ليستيقظ بعد فترة توقف.</p>
          <div className='flex flex-wrap justify-center gap-2'>
            <Button size='lg' onClick={retryRestore}>إعادة المحاولة</Button>
            <Button size='lg' variant='outline' onClick={signOut}>تسجيل الخروج</Button>
          </div>
        </div>
      </div>
    )
  }
  return children
}

export default function App() {
  return (
    <ThemeProvider>
    <AccessibilityProvider>
      <ToastProvider>
        <StoreProvider>
          <LookupsProvider>
            <SessionGate>
              <HashRouter>
                <Routes>
                  <Route path='/welcome' element={<Landing />} />
                  <Route path='/login' element={<Auth13 />} />
                  <Route path='/register' element={<Register />} />
                  <Route path='/forgot-password' element={<ForgotPassword />} />
                  <Route path='/verify' element={<TwoFactorAuthentication />} />
                  <Route element={<Guard><AppShell /></Guard>}>
                    <Route path='/jobs' element={<Guard role='disabled_user'><SeekerJobs /></Guard>} />
                    <Route path='/applications' element={<Guard role='disabled_user'><SeekerApplications /></Guard>} />
                    <Route path='/help' element={<Guard role='disabled_user'><SeekerHelp /></Guard>} />
                    <Route path='/directory' element={<Guard role='disabled_user'><Directory /></Guard>} />
                    <Route path='/tools' element={<Guard role='disabled_user'><Tools /></Guard>} />
                    <Route path='/sos' element={<Guard roles={['disabled_user', 'volunteer']}><Sos /></Guard>} />
                    <Route path='/shops' element={<Guard roles={['disabled_user', 'volunteer']}><Shops /></Guard>} />
                    <Route path='/communities' element={<Communities />} />
                    <Route path='/places' element={<Places />} />
                    <Route path='/settings' element={<Settings />} />
                    <Route path='/notifications' element={<Notifications />} />
                    <Route path='/messages' element={<Messages />} />
                    <Route path='/messages/:conversationId' element={<Messages />} />
                    <Route path='/volunteer' element={<Guard role='volunteer'><VolunteerRequests /></Guard>} />
                    <Route path='/company' element={<Guard role='company'><CompanyJobs /></Guard>} />
                    <Route path='/association' element={<Guard role='association'><AssociationDashboard /></Guard>} />
                    <Route path='/shop' element={<Guard role='shop'><ShopDashboard /></Guard>} />
                    <Route path='/admin' element={<Guard role='admin'><AdminDashboard /></Guard>} />
                    <Route path='/chat/:requestId' element={<Guard roles={['disabled_user', 'volunteer']}><Conversation /></Guard>} />
                  </Route>
                  <Route path='*' element={<Home />} />
                </Routes>
              </HashRouter>
            </SessionGate>
          </LookupsProvider>
        </StoreProvider>
      </ToastProvider>
    </AccessibilityProvider>
    </ThemeProvider>
  )
}
