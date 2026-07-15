# MiniFeed delivery handoff

## Goal

Complete only `PROJECT.md` P0, preserve history, and normal Push `codex/minifeed-mvp` to the existing `origin`.

## Current slice

- Implementation, provider-independent verification, documentation, and GitHub Push are complete.
- Only provider-side Supabase setup and the resulting live checks remain.

## Verified

- `npm ci`: PASS, 489 packages installed from lockfile.
- `npm run lint`: PASS.
- `npm run typecheck`: PASS.
- `npm test`: PASS, 4 files and 21 tests.
- `npm run build`: PASS, Next.js 16 production output generated.
- `npm run test:e2e`: 2 PASS; 4 provider-dependent SKIPPED.
- Secret scan: PASS before the test/tooling commit.
- Browser defects found and fixed: provider-auth navigation delay, blocking header claims lookup, parallel dev cache collision, and incorrect HTTP-status assumption for streamed not-found.

## Next actions

1. Apply the migration and seed in Supabase.
2. Enable Anonymous Sign-Ins.
3. Run the four live specifications with `E2E_SUPABASE_READY=1`.
4. Configure the same public variables in Vercel when deployment is authorized.

## Key contracts

- Feed order is `(created_at DESC, id DESC)`; fetch 11 and display 10.
- Comments are trimmed and 1..200 characters in client, server, and SQL.
- Browser input never supplies trusted `author_id`; server auth and RLS enforce ownership.
- No P1 or Non-goal feature is implemented.
- No force Push, rebase, destructive reset, or existing commit amend.

## Git state

- Branch: `codex/minifeed-mvp`
- Commits: `677886e` scope; `9e7eacb` database; `0bc16a6` feed; `08d404b` comments; `7e67978` tests; `96042e3` docs.
- Remote: `https://github.com/MinchoLover/minifeed.git`; `origin/codex/minifeed-mvp` is the upstream.

## External blockers

- Remote Supabase application schema/feed RPC are absent.
- Anonymous Sign-Ins are disabled.
- Four live Playwright scenarios and Vercel deployment need provider configuration/authority.
- `gh` is unauthenticated; direct Git remote authentication and Push succeeded independently.
