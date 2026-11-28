import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AccessibilityProvider } from '@/lib/accessibility'
import { StoreProvider, useStore } from '@/lib/store'
import { ToastProvider } from '@/components/toast'
import Auth13 from '@/components/ui/auth-13'
import TwoFactorAuthentication from '@/components/shadcn-studio/blocks/two-factor-authentication-01/two-factor-authentication-01'
import AppShell from '@/components/app-shell'
import Register from '@/pages/register'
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

const HOME = { disabled_user: '/jobs', volunteer: '/volunteer', company: '/company', association: '/association', admin: '/admin' }

function Guard({ role, children }) {
  const { me } = useStore()
  if (!me) return <Navigate to='/login' replace />
  if (role && me.role !== role) return <Navigate to={HOME[me.role]} replace />
  return children
}

function Home() {
  const { me } = useStore()
  return <Navigate to={me ? HOME[me.role] : '/login'} replace />
}

export default function App() {
  return (
    <AccessibilityProvider>
      <ToastProvider>
        <StoreProvider>
          <BrowserRouter>
            <Routes>
              <Route path='/login' element={<Auth13 />} />
              <Route path='/register' element={<Register />} />
              <Route path='/verify' element={<TwoFactorAuthentication />} />
              <Route element={<Guard><AppShell /></Guard>}>
                <Route path='/jobs' element={<Guard role='disabled_user'><SeekerJobs /></Guard>} />
                <Route path='/applications' element={<Guard role='disabled_user'><SeekerApplications /></Guard>} />
                <Route path='/help' element={<Guard role='disabled_user'><SeekerHelp /></Guard>} />
                <Route path='/directory' element={<Guard role='disabled_user'><Directory /></Guard>} />
                <Route path='/tools' element={<Guard role='disabled_user'><Tools /></Guard>} />
                <Route path='/places' element={<Places />} />
                <Route path='/settings' element={<Guard role='disabled_user'><Settings /></Guard>} />
                <Route path='/volunteer' element={<Guard role='volunteer'><VolunteerRequests /></Guard>} />
                <Route path='/company' element={<Guard role='company'><CompanyJobs /></Guard>} />
                <Route path='/association' element={<Guard role='association'><AssociationDashboard /></Guard>} />
                <Route path='/admin' element={<Guard role='admin'><AdminDashboard /></Guard>} />
                <Route path='/chat/:requestId' element={<Conversation />} />
              </Route>
              <Route path='*' element={<Home />} />
            </Routes>
          </BrowserRouter>
        </StoreProvider>
      </ToastProvider>
    </AccessibilityProvider>
  )
}
