# PROJECT - MiniFeed

## Snapshot

- Status: implementation
- Repository: `MinchoLover/minifeed` (existing `origin`; visibility not verified because GitHub CLI is not authenticated)
- Target branch: `codex/minifeed-mvp`
- Push required: yes, normal Push only
- Deployment target: Vercel-ready; deploy only after the local quality gate and authenticated Push

## Problem

MiniFeed proves one Instagram-style interaction across the browser, Next.js server boundary, and Supabase database without expanding into a full social network.

## Target user

A reviewer or learner who needs to inspect a small, reproducible full-stack implementation with explicit product, security, and verification decisions.

## Primary user journey

Open the newest-first feed -> open a post -> add a comment as an anonymous authenticated user -> reload and see the persisted comment -> delete only that user's comment.

## P0 scope

- A responsive feed of seeded posts with 10-item cursor-based Load more pagination, comment counts, recent comments, and local post imagery.
- Post detail with the full comment list plus loading, empty, error, and missing-resource states.
- Automatic Supabase anonymous authentication, server-validated comment creation, and owner-only comment deletion.
- Reproducible Supabase migrations, RLS, seed data, unit coverage, Playwright specifications, documentation, and evidence-backed delivery.

## P1 / later

- Feed aggregation denormalization only if measured comment volume makes the SQL read function expensive.
- Real account lifecycle, image storage/upload, and broader browser coverage after the P0 flow is proven.

## Non-goals

- Likes, follows, direct messages, stories, notifications, search, and administration.
- Post creation, comment editing, or real image upload.
- Infinite scroll or optimistic comment mutations.

## Technology and services

- Application: Next.js App Router, React, TypeScript, Tailwind CSS
- Data: Supabase Postgres with repository-owned SQL migrations and seed data
- Authentication: Supabase anonymous users with SSR cookies
- Testing: Vitest for domain logic and Playwright for browser flows
- Delivery: npm, Git, GitHub `origin`, and a Vercel-compatible production build

## Constraints and assumptions

- Existing starter code, Git history, and the pre-existing `docs/DECISIONS.md` edit must be preserved.
- Assume the configured Supabase project has no required application tables until the remote schema is successfully verified; applying SQL and enabling Anonymous Sign-Ins remain provider-side setup unless credentials permit automation.
- Seed posts keep immutable author display snapshots and never fabricate rows in managed `auth.users` or real-user profiles.
- Public post/profile/comment reads are acceptable for this demo; all writes require a real authenticated identity and database authorization.

## Data and security

- The server derives comment ownership from the current Supabase user and never accepts `author_id` from the browser.
- SQL constraints and server validation both enforce trimmed comments from 1 to 200 characters.
- RLS permits comment insertion and deletion only when `auth.uid()` matches `author_id`.
- Only publishable environment variable names are documented; real values and privileged keys stay untracked.

## Acceptance checks

| Area | Evidence |
|---|---|
| Feed | Newest-first deterministic order, first 10 posts, cursor Load more without duplicate IDs, and explicit empty/error states |
| Detail | Existing post and comments render; an unknown UUID reaches route-level 404 |
| Comment | Blank and over-200-character bodies fail; a valid comment persists after reload; duplicate submit is disabled |
| Permission | Only the owner sees delete UI, the server checks identity, and RLS rejects another user's direct delete |
| Quality | Lockfile install, lint, typecheck, unit tests, build, and available Playwright checks have recorded outcomes |

## Demo path

1. Apply migrations and seed, enable Supabase Anonymous Sign-Ins, and open `/`.
2. Load the next feed page, then open `/posts/[postId]`.
3. Add a comment, reload, and confirm persistence.
4. Delete the owned comment and verify another author's comment has no delete action.


## Implementation decisions

### Feed ordering and cursor

- Feed order is `(created_at DESC, id DESC)`.
- The pagination cursor contains both `created_at` and `id`.
- The next page must use the same compound ordering.
- Post IDs must not be duplicated across pages.
- The default page size is 10.

### Comment ordering

- The full comment list is ordered by `(created_at ASC, id ASC)`.
- Recent feed-card comments may be fetched newest-first but must be displayed in chronological order.
- Comment ownership is derived exclusively from the authenticated Supabase user.

### Author model

Seeded posts and authenticated commenters use different author strategies.

- Seeded posts store immutable display snapshots such as:
  - `author_name`
  - `author_avatar_url`
- Seed data must not insert fabricated users into `auth.users`.
- Authenticated anonymous users receive a `profiles` row keyed by their real `auth.users.id`.
- Comments reference the authenticated user/profile through `author_id`.
- Post author snapshots are presentation data and are not treated as authenticated identities.

### Provider-dependent setup

Assume the remote Supabase project has no required application tables until verified.

The repository must still contain:

- reproducible SQL migrations
- RLS policies
- seed SQL
- environment variable documentation
- anonymous-auth setup instructions
- a clear setup-state UI when required configuration is absent

Missing provider credentials must not prevent completion of code, migrations,
unit tests, documentation, local commits, or GitHub Push.

Live persistence, live RLS integration checks, and deployment may be reported
as blocked only when the required authenticated provider access is unavailable.

### Test layers

Tests are divided into three levels:

1. Unit tests:
   - cursor construction
   - comment validation
   - ownership-related domain behavior

2. Application tests:
   - feed rendering
   - empty/error states
   - detail 404 behavior
   - form pending and validation behavior

3. Live integration/E2E tests:
   - anonymous sign-in
   - comment persistence after reload
   - owner deletion
   - rejection of another user's delete attempt

Live tests require a configured Supabase project.
Tests that were not executed must never be reported as passing.

### Delivery boundaries

- Existing `origin` must be reused.
- Do not create a duplicate GitHub repository.
- Create or use `codex/minifeed-mvp`.
- Preserve existing history and the current `docs/DECISIONS.md` modification.
- Never amend existing user commits.
- Never use force push.
- P1 and Non-goals must not be implemented during this delivery.

## Completion policy

- “Complete” means every P0 item and every acceptance check has either:
  - passed with recorded evidence, or
  - been marked as blocked by a specific provider-side dependency.
- A provider-side blocker must not prevent completion of unrelated code, tests, documentation, commits, or Push.
- P1 and Non-goals must remain unimplemented.
- The final report must distinguish:
  - verified
  - implemented but not live-tested
  - blocked
