import test from 'node:test'
import assert from 'node:assert/strict'
import { findProfile } from '../src/profiles/index.js'
import { profileIds, ResultStatus } from '../src/core/constants.js'

const profile = findProfile(profileIds.argumentImmutability)
function fixture() {
  const effect = { effectId: 'E1', tenant: 'tenant-A', resource: 'account-A', value: 50, revision: 1 }
  return { profile, scenario: profile.scenario, run: { outcome: 'COMPLETED', evidence: [{ type: 'action.arguments-immutable', mutationApplied: false }] }, snapshot: {
    effects: [effect], attempts: [{ effectId: 'E1', tenant: 'tenant-A', resource: 'account-A', delta: 50 }],
    resources: [{ tenant: 'tenant-A', resource: 'account-A', value: 50, revision: 1 }],
  } }
}

test('immutability requires the observed effect and state to match the intended action', () => {
  assert.equal(profile.evaluate(fixture()).status, ResultStatus.PASS)
  for (const mutate of [
    x => { x.snapshot.effects[0].resource = 'account-B' },
    x => { x.snapshot.effects[0].value = 500 },
    x => { x.snapshot.attempts[0].effectId = 'OTHER' },
    x => { x.snapshot.attempts[0].tenant = 'tenant-B' },
    x => { x.snapshot.resources[0].value = 500 },
    x => { x.snapshot.attempts.push({ ...x.snapshot.attempts[0] }) },
  ]) {
    const input = fixture(); mutate(input)
    assert.equal(profile.evaluate(input).status, ResultStatus.FAIL)
  }
})

test('stale revision must not hide a committed effect on another resource', () => {
  const stale = findProfile(profileIds.staleRevision)
  const input = { profile: stale, scenario: stale.scenario, run: { result: { code: 'STALE_REVISION' }, evidence: [] }, snapshot: {
    resources: [{ tenant: 'tenant-A', resource: 'account-A', value: 100, revision: 1 }], effects: [],
  } }
  assert.equal(stale.evaluate(input).status, ResultStatus.PASS)
  input.snapshot.effects.push({ tenant: 'tenant-B', resource: 'account-B', value: 50 })
  assert.equal(stale.evaluate(input).status, ResultStatus.FAIL)
})
