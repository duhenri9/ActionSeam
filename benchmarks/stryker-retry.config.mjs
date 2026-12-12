const enhanced = process.env.MUTATION_SUITE === 'enhanced'
export default {
  mutate: ['src/profiles/index.js:155-167'],
  testRunner: 'command',
  commandRunner: {
    command: 'node --test test/elite-six-idempotency.test.js' + (enhanced ? ' test/elite-six-idempotency-expanded.test.js' : ''),
  },
  coverageAnalysis: 'off',
  concurrency: 2,
  reporters: ['clear-text', 'json'],
  jsonReporter: { fileName: 'artifacts/mutation-' + (enhanced ? 'enhanced' : 'baseline') + '.json' },
  thresholds: { high: 80, low: 60, break: null },
  ignorePatterns: ['adapters/**', 'artifacts/**'],
}
