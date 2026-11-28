import { ACCOMMODATIONS } from './data.js'

// Preset Resolver: merges multiple disability types without conflict; manual overrides always win.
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

// Accommodations implied by declared needs, plus any the seeker picked manually.
export function neededAccommodations(profile) {
  const fromNeeds = ACCOMMODATIONS.filter(a => profile.need_types.includes(a.category)).map(a => a.accommodation_id)
  return [...new Set([...fromNeeds, ...profile.extra_accommodations])]
}

// Job match: accommodations 45, arrangement 25, skills 20, employment type 10.
export function matchJob(job, profile, city) {
  const needed = neededAccommodations(profile)
  const covered = needed.filter(id => job.accommodations.includes(id))
  const accScore = needed.length ? (covered.length / needed.length) * 45 : 45

  const wantsArrangement = profile.work_arrangements.includes(job.work_arrangement)
  const reachable = job.work_arrangement === 'remote' || job.location === city
  const arrScore = (wantsArrangement ? 15 : 0) + (reachable ? 10 : 0)

  const skillHits = job.skills.filter(s => profile.skills.includes(s))
  const skillScore = job.skills.length ? (skillHits.length / job.skills.length) * 20 : 0

  const typeOk = profile.employment_types.includes(job.employment_type)

  return {
    score: Math.round(accScore + arrScore + skillScore + (typeOk ? 10 : 0)),
    covered,
    missing: needed.filter(id => !job.accommodations.includes(id)),
    reasons: [
      { key: 'acc', ok: covered.length === needed.length, label: `${covered.length} من ${needed.length} تسهيلات تحتاجها` },
      { key: 'arr', ok: wantsArrangement && reachable, label: reachable ? 'نظام العمل مناسب لمدينتك' : 'المقر في مدينة أخرى' },
      { key: 'skill', ok: skillHits.length > 0, label: skillHits.length ? `مهارات مشتركة: ${skillHits.join('، ')}` : 'لا توجد مهارات مشتركة' },
      { key: 'type', ok: typeOk, label: typeOk ? 'نوع الدوام ضمن تفضيلاتك' : 'نوع الدوام خارج تفضيلاتك' },
    ],
  }
}

// Volunteer match: skill 40, mode/area 25, verification 15, day 10, rating 10.
// Field help requires a verified volunteer who offers field help in the same area.
export function matchVolunteer(request, volunteer) {
  const skillOk = volunteer.skills.includes(request.skill_id)
  const verified = volunteer.verification_status === 'verified'
  const areaOk = request.help_mode === 'online'
    || (volunteer.help_mode === 'online_and_field' && volunteer.service_area === request.approximate_area)
  const eligible = request.help_mode === 'online' || (verified && areaOk)
  const dayOk = volunteer.days.includes(request.preferred_day)

  const score = !eligible ? 0 : Math.round(
    (skillOk ? 40 : 0) + (areaOk ? 25 : 0) + (verified ? 15 : 0) + (dayOk ? 10 : 0) + (volunteer.rating / 5) * 10,
  )

  return {
    score,
    eligible,
    reasons: [
      { key: 'skill', ok: skillOk, label: skillOk ? 'يملك المهارة المطلوبة' : 'المهارة المطلوبة غير مسجلة' },
      { key: 'area', ok: areaOk, label: request.help_mode === 'online' ? 'المساعدة عن بعد' : areaOk ? `يغطي ${request.approximate_area}` : `لا يغطي ${request.approximate_area}` },
      { key: 'verified', ok: verified, label: verified ? 'هوية موثقة' : 'التوثيق قيد المراجعة' },
      { key: 'day', ok: dayOk, label: dayOk ? `متاح يوم ${request.preferred_day}` : `غير متاح يوم ${request.preferred_day}` },
    ],
  }
}
