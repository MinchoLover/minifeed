# MiniFeed definition of done

Only command, file, Git, or runtime evidence is checked. Provider-dependent checks remain unchecked when they were skipped.

## Functional

- [x] PASS: SQL ordering and unit tests enforce a 10-item `(created_at, id)` cursor page with one look-ahead row.
- [x] PASS: Feed merging preserves order and removes duplicate post IDs in unit tests.
- [x] PASS: Post detail, chronological comments, loading, empty, error, and route-level not-found components are implemented.
- [x] PASS: Blank and over-200-character comments are rejected by shared validation and SQL constraints; valid input is trimmed.
- [x] PASS: Server Actions prevent duplicate submission, preserve failed input, derive the user on the server, and revalidate after create/delete.
- [ ] BLOCKED: Live seeded feed, Load more, valid comment persistence after reload, and owner delete need the repository migration/seed applied to Supabase.
- [ ] BLOCKED: Live anonymous sign-in, non-owner delete UI, and direct RLS rejection need Anonymous Sign-Ins enabled on that project.

## UX

- [x] PASS: Feed/detail loading, empty, recoverable error, and missing-post states exist.
- [x] PASS: Playwright rendered the invalid-post state and retryable provider error in installed Chrome.
- [x] PASS: Controls have accessible names, focus styles, pending locks, stable dimensions, and delete confirmation.
- [ ] BLOCKED: The live responsive feed browser specification was written but skipped because the remote schema is absent.

## Data and security

- [x] PASS: Migration contains tables, constraints, compound indexes, auth profile trigger, grants, RLS, and a security-invoker feed function.
- [x] PASS: Seed contains 12 fixed posts and references four repository-owned local images without fabricated `auth.users` rows.
- [x] PASS: Browser input never supplies trusted `author_id`; authenticated server state and RLS enforce ownership.
- [x] PASS: Static database-contract tests cover RLS enablement, insert/delete ownership policies, trigger, and body constraints.
- [x] PASS: Secret scan found no sensitive tracked/staged filename, credential pattern, privileged remote URL, or unignored local environment file.

## Verification

- [x] PASS: `npm ci` installed 489 packages from the committed lockfile.
- [x] PASS: `npm run lint` completed with no errors.
- [x] PASS: `npm run typecheck` completed with no errors.
- [x] PASS: `npm test` ran 4 files and 21 tests; all passed.
- [x] PASS: `npm run build` produced the Next.js 16 production build.
- [x] PASS: `npm run test:e2e` completed with 2 executable routing/error tests passed and 4 provider-dependent tests explicitly skipped.
- [x] PASS: Staged diff check and secret scan passed for the test/tooling commit.

## Documentation

- [x] PASS: `README.md`, `PROJECT.md`, `AGENTS.md`, and this file match the implemented scope.
- [x] PASS: Decisions, trade-offs, AI verification, problems, fixes, and real prior commit hashes are recorded.
- [x] PASS: Provider setup, test marker, Vercel variables, current limits, and non-goals are documented.

## Git and delivery

- [x] PASS: Existing work/history was preserved in coherent scope, database, feed, comment, and test commits.
- [x] PASS: Fetch showed `0` commits behind `origin/main`; the branch was pushed normally to existing `origin` and upstream tracking was set.
- [x] PASS: No force Push, destructive reset, rebase, or amend was used.
