# New project setup

1. Use this template; choose distinct repository name and appropriate visibility (private for infrastructure), default branch only unless needed.
2. Verify GitHub integration access. Fetch remote main TD first, customize AGENTS and decisions, define purpose, architecture, security, tests and release gates; reset checkpoint to new project's baseline.
3. Settings → General → Pull Requests: prefer squash-only. Enable native auto-merge only with verified enforced gates. Template files do not copy administrative settings.
4. Where supported, protect main: PRs, required protocol and functional/release checks, strict up-to-date, no bypass or force push/deletion. Verify enforcement. Run structural and relevant tests.
5. If private plan lacks protection, follow RELEASE-GATE-001 fallback: no native auto-merge or automatic production release from unprotected main. Do not make infrastructure public to obtain protections.
6. Keep secrets outside Git; use least privilege, separate service/data/backup boundaries and controlled releases. Test recovery, deployment and rollback where applicable.
7. Test a harmless PR end to end; verify final-head checks, merge and deployment independently; record actual capabilities.

Template upgrades do not update existing projects; preserve project-specific rules and historic attribution.


## MEMORY-001 setup

Set exact repository, canonical branch and website-source mapping (if applicable) in project docs. Initialize the compact checkpoint and TD index; follow [MEMORY_PROTOCOL.md](MEMORY_PROTOCOL.md). Keep repository-specific rules, release gates and privacy restrictions. Do not copy template maintenance or another project's state. Verify a fresh agent can resume the correct task before declaring adoption complete.
