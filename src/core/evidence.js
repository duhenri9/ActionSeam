export class EvidenceLog {
  #events = []
  #sequence = 0

  append(type, payload = {}) {
    if (Object.hasOwn(payload, 'seq') || Object.hasOwn(payload, 'type')) {
      throw new TypeError('Evidence payload cannot override reserved fields')
    }
    const event = Object.freeze({
      seq: this.#sequence++,
      type,
      ...structuredClone(payload),
    })
    this.#events.push(event)
    // Do not expose nested objects retained by the evidence log.
    return structuredClone(event)
  }

  all() {
    return structuredClone(this.#events)
  }

  ofType(type) {
    return this.#events.filter((event) => event.type === type).map((event) => structuredClone(event))
  }
}
