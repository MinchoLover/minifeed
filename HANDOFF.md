# MiniFeed autopilot handoff

## Goal

Complete only `PROJECT.md` P0 and Acceptance checks, commit by slice, and normal Push `codex/minifeed-mvp` to the existing `origin`. Do not implement P1 or Non-goals.

## Current slice

- Feed slice is staged across 26 paths: typed Supabase clients, safe anonymous session bootstrap, 10+1 compound cursor reads, deduplicated Load more, responsive feed, local images, and loading/empty/error/setup states.
- Security repair: claims verification failure returns without creating or replacing an identity.
- Accessibility repair: Load more transport failure retains the feed and uses a dedicated live announcement.
- Next operation: stage this handoff, inspect cached diff and secrets, commit feed, then implement post detail/comments.

## Verified

- Data migration has 12 unique seed IDs, 4 valid local asset paths, constraints, compound indexes, auth profile trigger, RLS, and a security-invoker feed function.
- Independent data review found no high-severity SQL/RLS blocker.
- `npm run lint`: PASS after the latest feed repairs.
- `npx tsc --noEmit --incremental false`: PASS after the latest feed repairs.
- Cursor round-trip and invalid-input Node probe: PASS.
- `npm run build` outside the port-restricted sandbox: PASS.
- Secret check: PASS before final feed staging.
- Updated skill quick-gate wrapper: FAIL only because sandbox denied writing its captured log under `.git`; the underlying direct checks above passed.

## Next actions

1. Commit the staged feed slice.
2. Implement `/posts/[postId]`, full chronological comments, loading/error/empty/404.
3. Implement server-validated create and authenticated/RLS-protected delete with client pending/error/confirmation states.
4. Add Vitest unit tests and Playwright live specifications; mark provider-dependent skips honestly.
5. Pin compatible packages, add scripts/config/example env, replace README, and reconcile project records.
6. Run full captured gate with required permission, secret scan, mobile/desktop browser checks, fetch/divergence check, commits, and direct normal Push.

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
- Commits: `677886e` scope/docs; `9e7eacb` schema/seed/RLS.
- Current feed slice is staged; `HANDOFF.md` is the only unstaged path.
- Remote: `https://github.com/MinchoLover/minifeed.git`; no branch upstream yet.

## External blockers

- Remote Supabase application tables are absent; only publishable credentials are available.
- Migration/seed application and Anonymous Sign-Ins toggle require provider authority.
- Live persistence and negative RLS E2E remain blocked until provider setup.
- `gh` is unauthenticated; direct HTTPS `git push` must still be attempted.
