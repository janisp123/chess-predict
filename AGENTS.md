# Agent instructions — customize for this project

## Task-specific rule lookup

Before each new or resumed task, fetch the current remote [TD entry](docs/TD_LIST.md) and [checkpoint](docs/WORK_CHECKPOINT.md); read the mandatory authority, STOP, safety and release rules here and in the local project protocol. Verify the exact revision and overlapping PRs. Then read the complete applicable sections, including exceptions and dependencies, from the local [project protocol](docs/AGENT_PROTOCOL.md), [memory protocol](docs/MEMORY_PROTOCOL.md), and [decisions](docs/DECISIONS.md). Skip unrelated history. If a necessary rule is missing or conflicts, hold the affected action. This navigation does not change approvals or local safeguards.

## Project protocol v1.0 — operating update (2026-11-29)

Follow the task-specific lookup above; verify current main and overlapping PRs. GitHub is the source of truth. Owner = final approver; chat = ChatGPT; cw = ChatGPT Work; codex = Codex. Preserve attribution. Task entries alone are not authorization.

## MEMORY-001 — shared durable project memory (Owner, 2026-11-30)

Read [docs/MEMORY_PROTOCOL.md](docs/MEMORY_PROTOCOL.md). Bind the exact repository and authoritative branch before acting; a website, similarly named repository, cached conversation or old local checkout is not proof of identity. Fetch the remote TD entry and compact checkpoint first, then the current active branch/PR and only task-relevant evidence. Preserve mandatory security, review and release checks. Save meaningful progress during work, including exact revisions, pending checks, failures and next action; verify remote persistence. Never restart completed work or overwrite another agent's newer state. This supersedes older exhaustive-reading instructions only; stronger project-specific gates remain binding.

## Universal rules

- HANDOFF-001: Cc checks other workers read-only; Ac requests a scoped opinion; R is read-only. Use the full verb `reply` for explicitly authorized handoff responses. Follow the [shared handoff rules](https://github.com/janisp123/ai-project-template-public/blob/main/docs/AGENT_PROTOCOL.md#attribution-and-handoffs); no routine owner relay.

- CODEX-001: use the least costly suitable available worker and independent review when materially useful; [shared evidence-first rules](https://github.com/janisp123/ai-project-template-public/blob/main/docs/AGENT_PROTOCOL.md#qual-001--engineering-priorities). Verify capability; no implied new authority.

- CONTINUOUS-001: continue approved work by default within active session; no routine C/S/M prompts. Follow shared protocol; stop only for genuine input, safety, scope, completion or execution limits.

- QUAL-001: correctness, security, privacy, maintainability and useful evidence over quantity or speed. No bypass of checks.
- AUTO-001: automate repeatable setup, configuration, tests, deployments, monitoring, backups and recovery where applicable. Least privilege, no secrets in Git, documented beginner-friendly manual recovery. Verify capabilities rather than assume them.
- PORT-001: each application must be independently sellable, transferable, renameable and deployable on another domain/server without affecting other projects. Separate repository, isolated containers/services, separate databases and credentials, configurable branding/domain, replaceable third-party accounts, independent backup/export/restore and reproducible deployment documentation. No hardcoded dependency on shared domain or VPS. Transfer data lawfully and respect licensing/account restrictions. Apply proportionately to project type; material exceptions require Owner approval.
- AUTO-MERGE-001 and RELEASE-GATE-001: conditional permission for checked merges of previously approved ordinary tasks; see shared protocol for gates and distinct production-release authorization.
- CHECKPOINT-001: record STARTED before implementation and preserve durable checkpoints and evidence.

- NEXT-ACTION-001: report meaningful verified results, changed blockers, owner input or requested status only; name the next action and who owns it.

- JOB-MONITOR-001: long CI jobs must publish genuine progress and heartbeat with bounded deadlines; use docs/JOB_MONITOR.md. Distinguish unknown telemetry from a confirmed overdue job; S reports an evidence-based phase checklist and progress indicator.

- NOTIFY-001: no routine Owner mentions or notification spam; alert only for awaited task completion or genuine Owner action. See shared protocol.

## Project-specific rules

Chess Predict is an independently deployable browser-only game. Current scope and tests are defined in the first-build design and plan under docs/superpowers/. No real user data, account, backend, runtime CDN, or shared credentials. The original first-build M/D gate remains historical, not blanket authority. For subsequent ordinary changes already authorized through integration/release, no redundant M/D; preserve verified licensing, exact CI, mobile browser checks, production health, and any specific owner release hold.

## Release lookup

Production: [Chess Predict](https://chess.paegle.dev/). Use the [current checkpoint](docs/WORK_CHECKPOINT.md) to verify the correct target and build; generic release guidance is in the [public starter checklist](https://github.com/janisp123/ai-project-template-public/blob/main/docs/NEW_PROJECT_SETUP.md#choose-and-record-the-release-target). No change to approval or release gates.

## Operational communication

Use [Attribution and handoffs](https://github.com/janisp123/ai-project-template-public/blob/main/docs/AGENT_PROTOCOL.md#attribution-and-handoffs) for status, next action, copyable relays, reserved approval controls and worker onboarding. Keep all project-specific safeguards; hold the affected action if mandatory rules can't be read.
