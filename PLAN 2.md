# MiniFeed delivery plan

`PROJECT.md` is the only product-scope authority. This plan orders its P0 work; it does not add P1 or non-goal features.

## Current state

- Branch: `codex/minifeed-mvp` from `71466b1`
- Existing user work: the in-progress `docs/DECISIONS.md` edit is incorporated and must remain preserved
- Remote: existing GitHub `origin`; GitHub CLI is not authenticated, so normal Git credentials will be tested directly before final Push
- Provider state: public environment names exist, but the application schema and Anonymous Sign-Ins require live provider verification/setup

## Slice 1 - Durable scope and data authorization

Status: in progress

- Keep `PROJECT.md`, `AGENTS.md`, `DONE.md`, `AI_GUIDE.md`, and decision logs aligned.
- Add profiles, posts, comments, constraints, indexes, profile trigger, grants, RLS, and a security-invoker compound-cursor feed function.
- Add idempotent seed SQL with at least 12 posts and repository-owned local images.
- Verify SQL structure, migration safety by review, asset references, and secret exclusions.
- Intended commits: scope/docs, then data/RLS/assets.

## Slice 2 - Anonymous session and feed read path

Status: pending

- Add typed Supabase/database boundaries plus cursor encode/decode validation.
- Attempt anonymous authentication when a cookie session is absent without blocking public reads.
- Render the first 10 newest posts with counts and recent comments.
- Load the next compound-cursor page and deduplicate post IDs.
- Add feed loading, empty, recoverable error, and configuration states.
- Verify cursor/domain unit tests, lint, and typecheck.
- Intended commit: responsive feed read flow.

## Slice 3 - Post detail and comment ownership flow

Status: pending

- Render the full post and ordered comment list with loading, empty, error, and route-level 404 states.
- Create comments through a Server Action with trim and 1..200-character validation; preserve input on failure and prevent duplicate submission.
- Delete only the current user's comment after confirmation; check identity on the server and rely on RLS as the final boundary.
- Revalidate feed/detail after mutations so reload reflects database state.
- Verify focused validation/action tests, lint, and typecheck.
- Intended commit: post detail and comment workflow.

## Slice 4 - Test harness and quality repair

Status: pending

- Pin compatible installed package versions and add Vitest plus Playwright without adding a second UI system.
- Add unit cases for cursor, merge/deduplication, comment validation, and owner presentation logic.
- Add Playwright specifications for feed/detail, validation, persistence, owner delete, non-owner protection, and 404; skip only when the required live provider marker is absent.
- Repair ESLint generated-directory scanning, remote font build dependency, and Turbopack root warning.
- Run `npm ci`, lint, typecheck, unit tests, build, and executable Playwright checks.
- Intended commit: test and tooling coverage.

## Slice 5 - Documentation, review, and delivery

Status: pending

- Replace starter README with implemented setup, migration/seed, anonymous auth, testing, deployment, and limitations.
- Reconcile `DONE.md`, decisions, AI verification, and progress with command evidence and real commit hashes.
- Run read-only correctness/security/accessibility review, full quality gate, secret scan, and staged/unstaged diff review.
- Fetch `origin`, inspect divergence, create final documentation commit, and normal Push `codex/minifeed-mvp`.
- Intended commit: final setup and verification records.

## Manual/provider boundary

- Applying repository SQL, enabling Supabase Anonymous Sign-Ins, live persistence/RLS E2E, and Vercel provider configuration can be marked blocked only after the local implementation and non-provider checks are complete.
- No provider blocker may prevent local code, test specifications, docs, commits, or a direct normal Git Push attempt.
