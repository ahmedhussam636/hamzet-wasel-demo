// The disabled-user sign-up calls: register → confirm the phone code → save needs and preferences
import {
  accessibility as accessibilityApi,
  auth as authApi,
  employment as employmentApi,
  me as meApi,
} from '@/lib/api/endpoints'
import { normalizeEgyptPhone } from '@/lib/api/normalize'

// Resolve selected accommodation IDs from onboarding needTypes + extraAcc keys
export function resolveOnboardingAccommodationIds(form, accommodations = []) {
  const valid = accommodations.filter(a => a.id != null)
  const fromNeeds = valid.filter(a => a.category && form.needTypes.includes(a.category))
  const fromExtra = valid.filter(a => a.key && form.extraAcc.includes(a.key))
  return [...new Set([...fromNeeds, ...fromExtra].map(a => a.id))]
}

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

// After sign-in. Grants consent first (sequentially to avoid 403 races), then saves
// profile city/name, accessibility settings, seeker profile, and employment preferences.
// Returns how many of the calls failed so the last step can report it.
export async function savePreferences(form, preset, accommodations = []) {
  const consent = form.consentNeeds && form.needTypes.length > 0
  const accommodationIds = resolveOnboardingAccommodationIds(form, accommodations)
  let failed = 0

  // 1. Grant consent first so subsequent accessibility/employment writes are authorized
  if (consent) {
    const consentResults = await Promise.allSettled([
      accessibilityApi.grantConsent(),
      meApi.grantConsent(form.needTypes),
    ])
    if (consentResults.every(r => r.status === 'rejected')) failed += 1
  }

  // 2. Save profile basics, accessibility display settings, and work preferences
  const calls = []

  if (form.name.trim() || form.city) {
    calls.push(() => meApi.patchSettings({
      ...(form.name.trim() ? { displayName: form.name.trim() } : {}),
      ...(form.city ? { city: form.city } : {}),
    }))
  }

  calls.push(() => accessibilityApi.patch({
    ...(consent ? { need_types: form.needTypes } : {}),
    fontSize: preset.fontSize,
    highContrast: !!preset.highContrast,
    largeTargets: !!preset.largeTargets,
    reducedMotion: !!preset.reducedMotion,
  }))

  if (consent) {
    calls.push(() => meApi.patchSeekerProfile({
      need_types: form.needTypes,
      work_arrangements: form.workArr,
      employment_types: form.empTypes,
      extra_accommodations: form.extraAcc.map(String),
    }))

    if (form.workArr.length || form.empTypes.length || accommodationIds.length) {
      calls.push(() => employmentApi.put({
        workArrangement: form.workArr[0] || null,
        employmentType: form.empTypes[0] || null,
        shiftType: null,
        accommodationIds,
        extraAccommodations: null,
        skillIds: [],
      }))
    }
  }

  const results = await Promise.allSettled(calls.map(fn => fn()))
  failed += results.filter(r => r.status === 'rejected').length
  return failed
}
