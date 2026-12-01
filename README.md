# Beacon｜研灯 — Financial Research Decision Chain

**[Try Beacon](https://yivenwang.github.io/financial-research-decision-chain/)** · [Replay real research cases](https://yivenwang.github.io/financial-research-decision-chain/questions/) · [Reproduce or self-host](docs/PORTFOLIO_HOSTING.md)

Review an Anker filing, trace evidence into a calculation, and save, export or roll back a research version in your browser. The public site includes three archived model answers and three original/revised memos. The full Node application supports operator-configured live generation.

[PR #35 会话隔离与备份恢复 RC](docs/PR35_SESSION_RECOVERY_RC.md)

[2026-10-09 人工审验后二次技术审计与上线前检查](docs/REVIEWER_AUDIT_ROUND_2.md)
[Current project state and cross-chat baseline](docs/PROJECT_STATE.md) · [UI handoff](docs/UI_HANDOFF_V0.2.md) · [Manual question acceptance](docs/QUESTION_LIVE_ACCEPTANCE_V0.1.md)

Question entry: [`/questions`, implementation and acceptance boundaries](docs/QUESTION_INPUT_V0.1.md) supports confirmed research contracts, three bounded intents, validated evidence, structured answers and separately recorded draft review. New question prompts still require live-model content acceptance; ordinary CI uses explicitly labelled transport stubs.

**English** | [简体中文](README.zh-CN.md)

An auditable AI research-update prototype for fundamental equity research.

Instead of treating a new filing as a summarization task, the system asks:

- What changed?
- Which investment claims are affected?
- Which assumptions or kill criteria need review?
- What deterministic calculations change?
- What is the resulting decision impact?
- Can every important step be traced back to evidence and a versioned review?

Core chain:

`Source → Evidence → Claim → Assumption / Kill Criteria → Formula → Valuation → Decision → Human Review → Version`

> **Current scope:** Anker Innovations is the first end-to-end validation case. The architecture is designed for broader research workflows, but the current model input and automatic propagation remain limited to the Anker / C-04 path. Cross-company generalization has not yet been validated.

## Why this project exists

Financial research agents should not pretend to replace investor judgment. This project separates three responsibilities:

- **LLM:** research-language synthesis, candidate relationships, explanation and memo drafting under evidence constraints;
- **deterministic code:** financial calculations, unit/period handling, formula propagation, thresholds and reproducible comparisons;
- **human reviewer:** final claim validity, assumption ranges, professional judgment and investment decisions.

The design goal is not identical investment conclusions. It is a workflow in which machine-executable steps are auditable and important human decisions remain explicit.

## Architecture

```mermaid
flowchart LR
    A[Source\nFilings / research materials] --> B[Evidence\nExtraction + source binding]
    B --> C[Claim\nResearch thesis]
    C --> D[Assumption / Kill Criteria]
    D --> E[Formula\nDeterministic calculation]
    E --> F[Valuation]
    F --> G[Decision impact]
    G --> H[Human Review]
    H --> I[Version\nSave / export / rollback]
    B --> J[LLM Research Memo\nEvidence-constrained synthesis]
    J --> H
```

| Layer | Responsibility |
| --- | --- |
| `apps/web/` | Next.js research workflow and UI |
| `lib/` | parser and deterministic decision-chain logic |
| `tests/` | parser, chain and regression tests |
| `docs/` | scope, freezes, model experiments, competition plan and audit history |
| `snapshots/` | migration/source integrity records |
| `blind-tests/` | preserved test-governance records |

For the precise capability boundary, see [`docs/SYSTEM_SCOPE.md`](docs/SYSTEM_SCOPE.md).

## What is implemented

- PDF-based research update workflow with source metadata and evidence lineage;
- Parser V0.6 regression-tested financial extraction;
- deterministic C-04 decision-chain propagation;
- evidence-aware LLM research memo generation;
- memo schema, citation/reference validation and blocking rules;
- human accept / return review state;
- human memo edits with separate revision history, content-bound reviews and original-versus-edited exports;
- version save, reload, export and rollback;
- preserved historical blind-test failures and regression records;
- Web interface under `apps/web/`.

## Quick start

Current CI baseline: Node.js 22.16.0 or a compatible Node 22 release.

```bash
cd apps/web
npm ci
npm run build
npm run preview:local
```

Open `http://127.0.0.1:3000` for a local guest preview with no provider credentials.

To run the deterministic test/build path:

```bash
cd apps/web
npm test
npm run build
npm run test:runtime
```

### Model configuration

The default model provider is DeepSeek. Configure credentials only in your local/server environment; never commit them.

```bash
MODEL_PROVIDER=deepseek
DEEPSEEK_API_KEY=your_server_side_key
DEEPSEEK_MODEL=deepseek-v4-pro
```

OpenAI remains an optional comparison provider through the variables documented in `apps/web/.env.example`.

## Validation status

As of 2026-09-13 on this feature branch:

| Area | Status |
| --- | --- |
| Parser V0.6 | merged and regression-tested |
| Chain V0.1 | merged; deterministic propagation currently limited to C-04 and linked nodes |
| Web workflow | real S-05 / S-06 upload → review → save → reload / rollback path tested |
| LLM memo | real DeepSeek technical flow completed; output still requires human content review |
| Professional accounting review (EG-01) | pending |
| Professional valuation/investment review (EG-02) | pending |
| Cross-company generalization | not yet validated |
| Human memo revision/version lineage | implemented in [PR #22](https://github.com/yivenwang/financial-research-decision-chain/pull/22); [CI](https://github.com/yivenwang/financial-research-decision-chain/actions/runs/34748664478) passed 38 targeted tests, 1 production runtime check and 3 Chromium flows, plus the production build; awaiting PR review |

**Technical workflow completion is not the same as financial accuracy, professional approval, long-term stability or cross-company generalization.**

The [human revision guide](docs/MEMO_HUMAN_REVISION_V0.1.md) explains editing, review states, exports and the UI task flow. PR #16 merged on 2026-09-10; human revision is delivered separately from its original model-content review.

The latest real-model content review is documented in [`docs/MEMO_CONTENT_REVIEW_RUN_10.md`](docs/MEMO_CONTENT_REVIEW_RUN_10.md). Historical failures are intentionally preserved rather than rewritten after repairs.

### Blind-test note

S-07 was originally used as Blind Test 02 and exposed a parser failure. That first-run history is preserved. After the repair, S-07 became regression material and must **not** be represented as an unseen holdout. Future generalization claims require new, genuinely unseen material.

## Project governance

Core financial definitions are not changed simply to make tests pass:

- Claim
- Assumption
- Kill Criteria
- Formula
- Valuation
- Decision

Meaningful changes to those definitions require explicit review. Historical failures, model-output limitations and rollback records remain part of the project history.

See [`AGENTS.md`](AGENTS.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md).

## UI handoff and replay preparation

The [non-visual readiness package](docs/NON_VISUAL_READINESS_V0.1.md) maps current pages to actual data and states, provides paragraph-level edits for all three archived memos, and includes an offline replay tool, run/deployment plan and professional review packet. On 2026-09-16, the project owner [accepted all three exact proposal versions](docs/MEMO_OWNER_REVIEW_RUN_10.md): 16 paragraph revisions and 2 retentions. Professional review, product UI and deployment remain pending.

## Contributing

External technical review is welcome, particularly in:

1. **Architecture & agent workflow** — evidence lineage, orchestration, review boundaries and reproducibility;
2. **Parser & reliability** — extraction robustness, table/period handling and failure blockers;
3. **Cross-company generalization** — configuration boundaries and truly unseen validation materials.

Please read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request.

## Security and data

Do not commit API keys, `.env` files, licensed research, proprietary institutional data, personal information or confidential financial materials. See [`SECURITY.md`](SECURITY.md).

## Financial disclaimer

This repository is a research and engineering prototype, not investment, accounting, legal, brokerage or portfolio-management advice. Model outputs and calculations require independent verification before real-world use. See [`DISCLAIMER.md`](DISCLAIMER.md).

## License

Licensed under the [Apache License 2.0](LICENSE).

The public community core remains Apache-2.0. Future commercial modules may be developed separately. See the [open-source and commercialization boundary](docs/OPEN_SOURCE_COMMERCIAL_BOUNDARY.md), [NOTICE](NOTICE), and [project name guidance](TRADEMARKS.md). These documents do not restrict commercial reuse permitted by LICENSE.

The license permits reuse and modification under its terms; it does **not** transfer authorship of this repository or allow removal of required attribution notices.

## Competition context

The project is being developed for the 2026 Beijing Undergraduate Financial Artificial Intelligence Competition under the theme of financial research agents. Competition delivery artifacts and product UI will continue to evolve separately from the frozen financial-business definitions above.

> Real product screenshots will be added after the UI is finalized. Until then, this README intentionally avoids mockups that could be mistaken for the running product.
