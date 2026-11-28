// Run: node --test src/lib/match.test.js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed } from './data.js'
import { matchJob, matchVolunteer, resolvePreset } from './match.js'

const db = seed()
const sara = db.seekerProfiles.u1
const job = id => db.jobs.find(j => j.job_id === id)
const req = id => db.helpRequests.find(r => r.request_id === id)

test('accessible hybrid job in seeker city beats onsite job in another city', () => {
  assert.ok(matchJob(job('j2'), sara, 'القاهرة').score > matchJob(job('j4'), sara, 'القاهرة').score)
})

test('job that covers every needed accommodation reports none missing', () => {
  assert.deepEqual(matchJob(job('j2'), sara, 'القاهرة').missing, [])
})

test('field request rejects unverified volunteer', () => {
  const r = matchVolunteer(req('r2'), db.volunteers.v6, 'القاهرة')
  assert.equal(r.eligible, false)
  assert.equal(r.score, 0)
})

test('online request ranks the volunteer with the exact skill first', () => {
  const ranked = Object.entries(db.volunteers)
    .map(([id, v]) => [id, matchVolunteer(req('r1'), v).score])
    .sort((a, b) => b[1] - a[1])
  assert.equal(ranked[0][0], 'u2')
})

test('preset resolver merges multiple needs and manual override wins', () => {
  const merged = resolvePreset(['visual', 'motor', 'hearing'], { fontSize: 16 })
  assert.equal(merged.highContrast, true)
  assert.equal(merged.largeTargets, true)
  assert.equal(merged.captionsFirst, true)
  assert.equal(merged.fontSize, 16)
})
