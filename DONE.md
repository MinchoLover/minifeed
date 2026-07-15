# MiniFeed definition of done

Do not check an item without command, file, Git, or runtime evidence. Use `PASS`, `FAIL`, `NOT RUN`, or `BLOCKED` notes for the final audit.

## Functional

- [ ] The feed is ordered newest first and initially returns at most 10 posts.
- [ ] Load more appends the next cursor page without duplicate posts.
- [ ] A post detail route renders the complete post and comment list.
- [ ] A Supabase anonymous user can create a valid comment and see it after reload.
- [ ] The owner can delete that comment; another user cannot.
- [ ] Blank and over-200-character comments are rejected without losing recoverable input.

## UX

- [ ] Feed and detail routes provide loading, empty, and error states.
- [ ] An unknown post uses a route-level 404 state.
- [ ] The primary flow is usable at mobile and desktop widths.
- [ ] Interactive controls have accessible names, keyboard focus, and stable dimensions.

## Data and security

- [ ] Schema, indexes, profile trigger, policies, and 12+ seed posts are reproducible from `supabase/`.
- [ ] Comment ownership comes from the authenticated server context, not browser data.
- [ ] SQL constraints and server code both validate comment bodies.
- [ ] RLS enforces owner-only comment deletion beyond the UI.
- [ ] No real secrets, privileged keys, build output, or local artifacts are tracked or staged.

## Verification

- [ ] `npm ci` succeeds with the committed lockfile.
- [ ] `npm run lint` passes.
- [ ] `npm run typecheck` passes.
- [ ] `npm test` passes.
- [ ] `npm run build` passes.
- [ ] Playwright/browser flows pass, or exact external blockers and substitute checks are recorded.
- [ ] Final diff and secret scan are reviewed.

## Documentation

- [ ] `README.md`, `PROJECT.md`, and this file match implemented behavior.
- [ ] Material decisions and trade-offs are recorded.
- [ ] AI-assisted work includes actual verification and corrections.
- [ ] Progress contains real commit references.

## Git and delivery

- [ ] Changes are split into coherent commits and existing work/history is preserved.
- [ ] Branch and remote divergence are inspected before Push.
- [ ] Commits are pushed normally, or the exact authentication/network blocker is recorded.
- [ ] Provider and deployment setup that remains manual is documented.
