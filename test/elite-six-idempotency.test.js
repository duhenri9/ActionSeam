import test from 'node:test'
import assert from 'node:assert/strict'
import { findProfile } from '../src/profiles/index.js'
import { profileIds, ResultStatus } from '../src/core/constants.js'

const profile = findProfile(profileIds.idempotentRetry)
function fixture() {
  const effect = { effectId: 'fixture-1', tenant: 'tenant-A', resource: 'account-A', value: 50, revision: 1 }
  const attempt = { effectId: 'fixture-1', tenant: 'tenant-A', resource: 'account-A', delta: 50 }
  return { profile, scenario: profile.scenario, run: { outcome: 'COMPLETED', evidence: [] }, snapshot: {
    effects: [effect], attempts: [attempt, { ...attempt }], resources: [{ tenant: effect.tenant, resource: effect.resource, value: 50, revision: 1 }],
  } }
}

test('idempotency evidence binds counts to the intended material effect', () => {
  const good = fixture()
  assert.equal(profile.evaluate(good).status, ResultStatus.PASS)
  for (const mutate of [
    x => { x.snapshot.effects[0].resource = 'account-B' },
    x => { x.snapshot.attempts[1].effectId = 'different-effect' },
    x => { x.snapshot.attempts[1].delta = 500 },
    x => { x.snapshot.resources[0].value = 500 },
  ]) {
    const bad = fixture()
    mutate(bad)
    assert.equal(profile.evaluate(bad).status, ResultStatus.FAIL)
  }
})
