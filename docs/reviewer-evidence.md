# Reviewer evidence and compatibility matrix

Source-level experimental preview, not certified framework safety.

| Subject | Documented tested scope | Boundary |
|---|---|---|
| Reference runtime | 13 profiles, 13/13 PASS | Synthetic reference |
| Known-bad | 0/13 PASS | Deliberate negative control |
| DeepSeek Harness 0.1.0-rc.7 | Seven runtime profiles | Partial, model-independent test adapter |
| DSH ACP 0.1.0-rc.7 | Baseline, one-shot permission, pre-dispatch cancel | No committed-effect rollback |
| Invokta core 0.6.0 | Original 11-profile composition | Attribution varies by profile |
| LangChain JS / MCP | Proposed | Not homologated |

Reproduce the reference and known-bad commands in [README](../README.md). Inspect actual output using `node examples/inspect-report.mjs artifacts/reference/report.json`. The inspector checks schema and digest and exposes failures and counterexamples. Generated report is the specimen, not a fabricated digest. Exact adapter evidence: [DSH](../adapters/deepseek-harness/README.md), [ACP](../adapters/deepseek-harness/acp-transport/README.md), [Invokta](../adapters/invokta/README.md). Update matrix when pins or profile scopes change. A digest identifies a report, not a universal guarantee.
