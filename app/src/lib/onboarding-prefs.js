// Per-user in-session fallback of onboarding choices so Settings immediately reflects
// what the person selected during sign-up (even before/without server consent sync).

const prefix = 'hw-onboarding-prefs:'

export function saveOnboardingSnapshot(userId, data) {
  if (!userId) return
  try {
    sessionStorage.setItem(`${prefix}${userId}`, JSON.stringify(data))
  } catch { /* storage blocked */ }
}

export function readOnboardingSnapshot(userId) {
  if (!userId) return null
  try {
    const raw = sessionStorage.getItem(`${prefix}${userId}`)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function patchOnboardingSnapshot(userId, patch) {
  if (!userId) return
  const cur = readOnboardingSnapshot(userId)
  if (!cur) return
  saveOnboardingSnapshot(userId, { ...cur, ...patch })
}

export function clearOnboardingSnapshot(userId) {
  if (!userId) return
  try {
    sessionStorage.removeItem(`${prefix}${userId}`)
  } catch { /* storage blocked */ }
}
