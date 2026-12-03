# JOB-MONITOR-001 — progress visibility for long CI jobs

Hosted Ubuntu GitHub Actions only; no VPS process, paid service, new secret or repository-write permission. The test supervisor emits a local heartbeat independently from actual task phase changes. A separate workflow step publishes immutable tiny JSON artifacts using the pinned official upload-artifact v4.6.2 action. GitHub REST can list artifact metadata before job completion. Artifacts expire after one day. This is telemetry, not an authorization or test gate substitute.

## Integration

Use a unique lower-case label per job/matrix shard; use a fresh hosted runner. Start the known, trusted test command with `python3 tools/job_monitor.py start LABEL HARD_SECONDS -- COMMAND ARGS`. In the actual test, invoke `job_monitor.mark("unique-phase", seconds)` (or `python3 tools/job_monitor.py mark unique-phase SECONDS`) at genuine stage boundaries, before the work begins. Never refresh the same phase to disguise lack of progress. The initial startup phase has a 120-second maximum. The supervisor enforces both each phase deadline and the hard deadline, terminating only its child process group on expiry; the workflow must also set an independent timeout. No production/secret-bearing workloads in this first version.

Add an initial local action `./.github/actions/job-monitor-tick` with label and wait-seconds 0, then repeated ticks at 60-second intervals until a terminal snapshot (see smoke workflow for conditional steps). Budget enough ticks for the hard deadline, including an extra snapshot for terminal state. Finish with `python3 tools/job_monitor.py finish LABEL` as a required step. It fails if the task is not confirmed passed. Never use continue-on-error on production acceptance checks. If runner/upload fails, report unknown or telemetry unavailable; no automatic cancellation or retry based on missing upload alone. GitHub job cleanup and workflow timeout remain independent safeguards.

## Read-only status

Read exact workflow run, head, attempt and job status first. List run artifacts with the GitHub Actions REST endpoint (paginate). For the exact label and run attempt, select highest sequence in metadata name `jm-LABEL-aATTEMPT-nSEQ-sSTAGE-hHEARTBEAT-pPROGRESS-dDEADLINE-xRESULT`. Unix seconds for heartbeat, actual phase start/progress and deadline; result running/passed/failed/overdue. No need to download artifact ZIP for routine status. Treat artifact names as untrusted telemetry; validate schema, timestamps, run attempt, label and exact revision. Missing/invalid/stale data is UNKNOWN, never a pass.

- Recent heartbeat (under 120 seconds), phase within deadline: supervisor alive, stage still within budget; no guarantee child is advancing inside stage.
- 120 seconds without heartbeat: suspected telemetry stall; 300 seconds: investigate runner/upload/process. Do not claim a frozen child solely from stale telemetry.
- Stage deadline exceeded or overdue result: overdue; check job and terminal evidence. Heartbeat alone never renews a phase deadline.
- Workflow success plus actual required tests passing: complete. A passed snapshot alone is insufficient; failed/cancelled workflow wins.
- On every report give next action, exact run link and next check interval. Before concluding stuck, inspect workflow step and compare deadline; distinguish missing telemetry, queued job and actual task overdue.

## Standard S progress report

For long-running tests, S/status must show an ordered phase checklist (completed, current, pending, failed/overdue, skipped or unknown as supported), what the active phase actually does, completed/total phases with a phase-count progress bar when practical, elapsed time, latest heartbeat timestamp/age, phase deadline, workflow hard limit, exact run link and NEXT ACTION FOR YOU. A phase-count percentage is not a time estimate. Use actual test source at the run's revision and verified telemetry/logs; do not assume every prior phase ran on branched paths or that every assertion passed merely because a phase changed. Label inferred phase completion separately from verified assertions; missing or incomplete evidence stays unknown. A refresh control may issue a new read-only S request when the UI supports it; otherwise provide plain text. Never claim automatic UI refresh, activate another agent, or send progress notifications merely for this report. NOTIFY-001 still applies.

Example (illustrative, not live):

- Completed — prepare image (phase transition observed)
- In progress — boot guest (waiting for independent SSH)
- Pending — install packages, exercise security tests, reboot, cleanup
- Progress: 1 of 6 phases (approximately 17% by phase count, not elapsed time)
- Elapsed, heartbeat timestamp/age, phase deadline, independent workflow timeout: report observed values; unknown if unavailable.
- Exact run link; refresh via S; NEXT ACTION FOR YOU: state concrete action.

Derive phase order from the exact revision's actual execution path; if artifacts are paginated or unavailable, report the coverage gap. Keep historical attempts separate; final test logs and required workflow conclusions override phase telemetry.

## Validation and limitations

Synthetic healthy, intentional over-deadline and failing child smoke workflows validate result propagation; verify an artifact is visible via API while a job is still running before claiming live observability. Actual VM integration is separate and must not interrupt existing active VM CI. This first version requires a bounded sequence of snapshot steps in the workflow; no dynamic loop or extra repository permissions. Logs remain subject to hosted-runner disk limits; final diagnostic tail is capped. Background supervisor is only within its hosted workflow job, not an agent service. Existing repositories need checked adoption.
