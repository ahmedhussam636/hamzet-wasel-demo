// The disabled-user sign-up calls: register → confirm the phone code → save needs and preferences
import { accessibility as accessibilityApi, auth as authApi, me as meApi } from '@/lib/api/endpoints'
import { normalizeEgyptPhone } from '@/lib/api/normalize'

// POST /auth/register/disabled-user. Needs are only sent when the person agreed to store them.
export function registerDisabledUser(form) {
  const consent = form.consentNeeds
  return authApi.registerDisabledUser({
    email: form.email.trim(),
    phone: normalizeEgyptPhone(form.phone),
    password: form.password,
    confirm_password: form.confirmPassword,
    agreed_terms: form.agreedTerms,
    display_name: form.name.trim(),
    city: form.city,
    need_types: consent ? form.needTypes : [],
    manual_mode: form.manualMode,
    work_arrangements: form.workArr,
    employment_types: form.empTypes,
    extra_accommodations: form.extraAcc.map(String),
    consent_needs: consent,
  })
}

// After sign-in. Returns how many of the calls failed so the last step can say so.
export async function savePreferences(form, preset) {
  const consent = form.consentNeeds && form.needTypes.length > 0
  const calls = []
  if (consent) {
    calls.push(async () => {
      await accessibilityApi.grantConsent()
      await meApi.grantConsent(form.needTypes)
      // Matching preferences need the consent first
      await meApi.patchSeekerProfile({
        need_types: form.needTypes,
        work_arrangements: form.workArr,
        employment_types: form.empTypes,
        extra_accommodations: form.extraAcc.map(String),
      })
    })
  }
  calls.push(() => accessibilityApi.patch({
    ...(consent ? { need_types: form.needTypes } : {}),
    fontSize: preset.fontSize,
    highContrast: !!preset.highContrast,
    largeTargets: !!preset.largeTargets,
    reducedMotion: !!preset.reducedMotion,
  }))
  const results = await Promise.allSettled(calls.map(fn => fn()))
  return results.filter(r => r.status === 'rejected').length
}
