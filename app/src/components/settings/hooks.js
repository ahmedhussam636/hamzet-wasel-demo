import { useAsync } from '@/lib/async'
import { accessibility as accessibilityApi, me as meApi } from '@/lib/api/endpoints'
import { pick } from '@/lib/api/normalize'

// The separate consent to store declared needs (disabled users only)
export function useNeedsConsent(enabled) {
  const state = useAsync(() => accessibilityApi.consent(), [], { enabled })
  return { ...state, granted: !!pick(state.data, 'granted') }
}

// Grants both consent records the API keeps (the needs consent and the accessibility consent),
// then stores the declared needs. Employment preferences need the accessibility one.
export async function grantNeedsConsent(needTypes) {
  await accessibilityApi.grantConsent()
  await meApi.grantConsent(needTypes)
  if (needTypes.length) await saveNeedTypes(needTypes)
}

// Withdraws both records; succeeds when at least one of them was withdrawn
export async function withdrawNeedsConsent() {
  const results = await Promise.allSettled([meApi.withdrawConsent(), accessibilityApi.withdrawConsent()])
  const failed = results.filter(r => r.status === 'rejected')
  if (failed.length === results.length) throw failed[0].reason
}

export async function saveNeedTypes(needTypes) {
  await meApi.patchSeekerProfile({ need_types: needTypes })
  await accessibilityApi.patch({ need_types: needTypes })
}

// need types saved on the server, from GET /me/accessibility
export const needTypesOf = data => {
  const list = pick(data, 'need_types', 'needTypes')
  return Array.isArray(list) ? list.map(String) : []
}
