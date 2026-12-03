// Run: node --test src/lib/match.test.js
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resolvePreset } from './match.js'

test('visual need raises font size and contrast', () => {
  const p = resolvePreset(['visual'])
  assert.equal(p.fontSize, 18)
  assert.equal(p.highContrast, true)
})

test('multiple needs merge without conflict', () => {
  const p = resolvePreset(['motor', 'hearing'])
  assert.equal(p.largeTargets, true)
  assert.equal(p.captionsFirst, true)
  assert.equal(p.highContrast, false)
})

test('manual overrides win', () => {
  assert.equal(resolvePreset(['visual'], { fontSize: 16 }).fontSize, 16)
})
