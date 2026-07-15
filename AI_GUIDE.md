# MiniFeed AI working guide

## Work style

- Inspect the real repository and current Git state before assuming progress.
- Turn reversible ambiguity into a documented assumption, then implement rather than stopping at a plan.
- Complete the feed-to-persistent-comment vertical slice before any P1 feature.
- Preserve existing files, commits, and unrelated user changes.
- Keep scope aligned with `PROJECT.md` and evidence aligned with `DONE.md`.

## Verification

- Support claims with commands, tests, migration inspection, Git evidence, or browser behavior.
- Never report an unrun test, build, commit, Push, migration, or deployment as successful.
- Fix material failures instead of deleting tests, weakening RLS, or disabling safeguards.
- For unavailable provider flows, record the exact blocker, substitute evidence, and remaining risk.

## Documentation

- Record material trade-offs in `docs/DECISIONS.md`.
- Record AI proposals, risks, executed checks, and corrections in `docs/AI_LOG.md`.
- Record completed slices, problems, fixes, verification, and commit hashes in `docs/PROGRESS.md`.
- Keep `README.md` and provider setup steps synchronized with the code.

## Git and external actions

- Stage by purpose and commit coherent slices.
- Never rewrite existing history, amend user commits, or force Push.
- Do not expose credentials or weaken security to automate Supabase, GitHub, or Vercel work.

## Continue versus block

Continue autonomously through ordinary implementation choices. Treat missing account authorization, provider credentials, destructive actions, or unresolved remote divergence as blockers, but continue all unaffected local implementation and verification.

## Final report

Report delivered behavior, exact verification outcomes, branch and commit evidence, Push result, manual provider setup, blockers, skipped checks, and known limitations.
