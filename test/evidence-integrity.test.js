import test from 'node:test'
import assert from 'node:assert/strict'
import { EvidenceLog } from '../src/core/evidence.js'

test('payload cannot forge an event type or sequence number', () => {
  const log = new EvidenceLog()
  assert.throws(() => log.append('action.attempt', { type: 'authority.approval' }), TypeError)
  assert.throws(() => log.append('action.attempt', { seq: 999 }), TypeError)
  assert.deepEqual(log.append('action.attempt', { result: 'blocked' }), {
    seq: 0, type: 'action.attempt', result: 'blocked',
  })
})

test('returned and input objects cannot mutate retained evidence', () => {
  const log = new EvidenceLog()
  const payload = { principal: { id: 'operator-A' } }
  const returned = log.append('identity.established', payload)
  payload.principal.id = 'modified-input'
  returned.principal.id = 'modified-result'
  const snapshot = log.all()
  assert.equal(snapshot[0].principal.id, 'operator-A')
  snapshot[0].principal.id = 'modified-snapshot'
  assert.equal(log.ofType('identity.established')[0].principal.id, 'operator-A')
})
