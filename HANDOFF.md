# MiniFeed autopilot handoff

## Goal

Complete only `PROJECT.md` P0 and Acceptance checks, commit by slice, and normal Push `codex/minifeed-mvp` to the existing `origin`. Do not implement P1 or Non-goals.

## Current slice

- Post detail/comment slice is unstaged: full chronological comments, route loading/error/empty/404, shared client/server body validation, authenticated create, owner-filtered delete, RLS final enforcement, pending lock, recovery, and confirmation UI.
- Security behavior: create provisions an anonymous user only for a confirmed missing session; delete never provisions a new identity and filters by the verified user ID.
- Read resilience: identity lookup failure hides owner controls but does not block public post/comment reads.
- Next operation: inspect and commit this slice, then configure unit/Playwright tests and package scripts.

## Verified

- Data migration has 12 unique seed IDs, 4 valid local asset paths, constraints, compound indexes, auth profile trigger, RLS, and a security-invoker feed function.
- Independent data review found no high-severity SQL/RLS blocker.
- `npm run lint`: PASS after the latest feed repairs.
- `npx tsc --noEmit --incremental false`: PASS after the latest feed repairs.
- Cursor round-trip and invalid-input Node probe: PASS.
- `npm run build` outside the port-restricted sandbox: PASS.
- Secret check: PASS before final feed staging.
- Updated skill quick-gate wrapper: FAIL only because sandbox denied writing its captured log under `.git`; the underlying direct checks above passed.
- Post/comment `npm run lint`: PASS.
- Post/comment `npx tsc --noEmit --incremental false`: PASS.
- Comment trim, blank, 200-character, and 201-character direct cases: 4 PASS.

## Next actions

1. Commit the post detail/comment slice.
2. Add Vitest unit tests and Playwright live specifications; mark provider-dependent skips honestly.
3. Pin compatible packages and add scripts/config/example env.
4. Run browser checks, replace README, and reconcile project records.
5. Run full captured gate with required permission, secret scan, fetch/divergence check, commits, and direct normal Push.

## Key contracts

- Compound order is `(created_at DESC, id DESC)`; fetch 11 and show 10.
- Comments are trimmed and 1..200 characters in client, server, and SQL.
- The browser never sends trusted `author_id`; server auth and RLS enforce ownership.
- A provider blocker cannot stop local code, tests, docs, commits, or Push attempt.
- No force Push, history rewrite, user-commit amend, or secret exposure.

## Relevant paths

- `PROJECT.md`, `PLAN.md`, `DONE.md`, `AGENTS.md`
- `supabase/migrations/20260715180000_create_minifeed.sql`, `supabase/seed.sql`
- `lib/minifeed/`, `lib/supabase/`
- `app/actions/`, `app/posts/`, `components/minifeed/`
- `tests/`, `docs/`

## Commands

- Focused: `npm run lint`, `npx tsc --noEmit --incremental false`
- Planned after tooling: `npm test`, `npm run test:e2e`, `npm run build`
- Skill gates: `quality-gate.sh --full`, `secret-check.sh`, `ship-preflight.sh`

## Git state

- Branch: `codex/minifeed-mvp`
- Commits: `677886e` scope/docs; `9e7eacb` schema/seed/RLS; `0bc16a6` feed.
- Current post detail/comment slice and this handoff update are unstaged.
- Remote: `https://github.com/MinchoLover/minifeed.git`; no branch upstream yet.

## External blockers

- Remote Supabase application tables are absent; only publishable credentials are available.
- Migration/seed application and Anonymous Sign-Ins toggle require provider authority.
- Live persistence and negative RLS E2E remain blocked until provider setup.
- `gh` is unauthenticated; direct HTTPS `git push` must still be attempted.
