# Durable owner-approved decisions

| ID | Date | Approved by | Decision | Status |
| --- | --- | --- | --- | --- |
| PRO-001 | 2026-11-18 | Owner | Common path `docs/TD_LIST.md` and shared project files across repositories. | Active |
| PRO-002 | 2026-11-18 | Owner | `chat`, `cw`, `codex` name distinct agent workflows. | Active |
| PRO-003 | 2026-11-18 | Owner | Read current remote TD before action; verify PRs, checks and handoffs. | Active |
| PRO-004 | 2026-11-18 | Owner | Bare “continue” is read-only: inspect/resume-plan/ask approval; “continue and implement” proceeds only within an already approved scope; “check status” stays read-only. | Superseded by PRO-005 |
| PRO-005 | 2026-11-29 | Owner | C resumes approved work; S/RO read only; M checked merge. | Active |
| AUTO-MERGE-001 | 2026-11-29 | Owner | Conditional standing merge authorization for ordinary approved work. | Active |
| RELEASE-GATE-001 | 2026-11-29 | Owner | Native auto-merge requires verified enforcement; production release separate. | Active |
| QUAL-001 / AUTO-001 | 2026-11-29 | Owner | Quality and security first; automation with safeguards. | Active |
| PORT-001 | 2026-11-29 | Owner | Independently transferable, renameable, deployable projects. | Active |
| CHECKPOINT-001 | 2026-11-29 | Owner | STARTED entry and durable evidence/checkpoints. | Active |

| CONTINUOUS-001 | 2026-11-29 | Owner | Continue authorized roadmap within active execution; no unnecessary C/S/M prompts; preserve all gates and pause controls. | Active |

| CODEX-001 | 2026-11-29 | Owner | Chat/CW first; Codex only for verified capability blockers, with minimum necessary handoff. | Superseded, 2026-12-26 |

| HANDOFF-001 | 2026-11-29 | Owner | Revised: only CC (check others), AC (ask others), R (read-only answer plus reply). Earlier CW/CX/AW/AX shortcuts superseded. Owner controls activation and usage. | Superseded, 2026-12-26 |

| NEXT-ACTION-001 | 2026-11-30 | Owner | Explicit NEXT ACTION FOR YOU in every work/status update; immediately identify required owner input. Applies across agents/projects. | Superseded, 2026-12-26 |
| COMMON-20261226 | 2026-12-26 | Owner | Current common protocol: R/RO/S/CC read-only, explicit reply for communication; C resumes previously authorized scope, cost-aware adviser choice and meaningful reporting; stronger local controls remain. | Active |

| JOB-MONITOR-001 | 2026-11-30 | Owner | Runner-only CI heartbeat and real phase deadlines; read-only telemetry, no extra credentials or subscriptions. | Active |

| NOTIFY-001 | 2026-11-30 | Owner | No routine mentions; one actionable awaited completion or genuine blocker notification, deduplicated. | Active |

| JOB-MONITOR-001 status format | 2026-11-30 | Owner | S uses verified phase checklist, phase-count progress, timing/heartbeat and read-only refresh when available. | Active |

| MEMORY-001 | 2026-11-30 | Owner | Shared Git-first memory; compact current checkpoint, exact repository/ref/PR verification, evidence on demand and optional replaceable VPS index after measured acceptance. Existing safety gates unchanged. | Active |

Add project-specific decisions only when explicitly approved; date and link superseding decisions. Avoid copying private conversations.
