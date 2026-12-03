// Preset Resolver: merges multiple disability types without conflict; manual overrides always win.
// Job and volunteer matching scores come from the API (GET /jobs, /jobs/{id}/match, /help/requests/{id}/matches).
export function resolvePreset(needTypes = [], manual = {}) {
  const base = {
    fontSize: needTypes.includes('visual') ? 18 : 16,
    highContrast: needTypes.includes('visual'),
    largeTargets: needTypes.includes('motor'),
    captionsFirst: needTypes.includes('hearing'),
    reducedMotion: false,
  }
  return { ...base, ...manual }
}
