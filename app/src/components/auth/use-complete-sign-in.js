import { useNavigate } from 'react-router-dom'
import { useStore } from '@/lib/store'
import { HOME } from '@/lib/routes'

// Turns a login / Google / 2FA response into a session:
// a pending 2FA token goes to /verify (in router state, never in storage), anything else signs in.
export function useCompleteSignIn() {
  const navigate = useNavigate()
  const { signInApi } = useStore()

  return async (response, { remember = false } = {}) => {
    const pendingToken = response?.pending_2fa_token || response?.pending2faToken
    if (pendingToken) {
      navigate('/verify', { state: { pendingToken, remember } })
      return
    }
    await signInApi(response, { remember })
    navigate(HOME[response?.role] || '/settings', { replace: true })
  }
}
