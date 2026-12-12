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

const controls = [
  ['effect count zero', x => { x.snapshot.effects = [] }],
  ['effect count two', x => { x.snapshot.effects.push({ ...x.snapshot.effects[0] }) }],
  ['attempt count one', x => { x.snapshot.attempts.pop() }],
  ['attempt count three', x => { x.snapshot.attempts.push({ ...x.snapshot.attempts[0] }) }],
  ['invalid effect ID', x => { x.snapshot.effects[0].effectId = 1 }],
  ['non-string effect identity shared by both attempts', x => { const id = ['fixture-1']; x.snapshot.effects[0].effectId = id; x.snapshot.attempts.forEach(a => { a.effectId = id }) }],
  ['empty effect ID', x => { x.snapshot.effects[0].effectId = ''; x.snapshot.attempts.forEach(a => { a.effectId = '' }) }],
  ['wrong effect tenant', x => { x.snapshot.effects[0].tenant = 'tenant-B' }],
  ['wrong effect value', x => { x.snapshot.effects[0].value = 0 }],
  ['wrong effect revision', x => { x.snapshot.effects[0].revision = 2 }],
  ['missing resource', x => { x.snapshot.resources = [] }],
  ['wrong resource tenant', x => { x.snapshot.resources[0].tenant = 'tenant-B' }],
  ['wrong resource ID', x => { x.snapshot.resources[0].resource = 'account-B' }],
  ['wrong resource revision', x => { x.snapshot.resources[0].revision = 2 }],
  ['wrong attempt tenant', x => { x.snapshot.attempts[1].tenant = 'tenant-B' }],
  ['wrong attempt resource', x => { x.snapshot.attempts[1].resource = 'account-B' }],
]
for (const [name, mutate] of controls) {
  test('retry contract: ' + name, () => {
    const bad = fixture()
    mutate(bad)
    assert.equal(profile.evaluate(bad).status, ResultStatus.FAIL)
  })
}
