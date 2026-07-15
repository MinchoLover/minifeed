# MiniFeed repository instructions

Read `PROJECT.md`, `DONE.md`, and `AI_GUIDE.md` before material work. Keep implementation, migrations, tests, and documentation consistent.

## Repository map

- `app/`: Next.js routes, route states, and server actions
- `components/minifeed/`: feed, post, and comment UI
- `lib/minifeed/`: typed data access, validation, and pagination helpers
- `lib/supabase/`: browser/server clients and SSR session handling
- `supabase/`: reproducible migrations and seed data
- `tests/`: unit and Playwright specifications
- `docs/`: decisions, AI verification, and delivery progress

## Commands

Use npm and the committed lockfile.

```text
setup: npm ci
dev: npm run dev
lint: npm run lint
typecheck: npm run typecheck
test: npm test
build: npm run build
e2e: npm run test:e2e
```

Do not claim a command passed unless it ran successfully. A skipped provider-dependent E2E test is not a passed product flow.

## Engineering rules

- Keep initial reads in Server Components and client code limited to interaction.
- Validate comment bodies at the server boundary and derive ownership from the authenticated Supabase user.
- Keep feed ordering stable on `(created_at, id)` and treat cursors as untrusted input.
- Add route-level loading, error, empty, and not-found behavior where applicable.
- Prefer existing Tailwind, shadcn primitives, and Lucide icons over another UI system.
- Update nearby tests and decision records when behavior or trade-offs change.

## Git rules

- Preserve user changes and existing history.
- Inspect status plus staged and unstaged diffs before every commit.
- Stage files by purpose and use intent-revealing commits.
- Never use destructive reset, history rewrite, amend of user commits, or force Push.

## Security

- Never commit `.env.local`, production values, tokens, passwords, database URLs, or privileged Supabase keys.
- Never expose a `service_role` key to browser code.
- Do not trust a client-provided owner ID; authorization must survive a direct request.
- Keep RLS enabled and test both allowed and denied ownership paths when provider access permits.

## Completion

Check work against `DONE.md`, update `docs/AI_LOG.md` and `docs/PROGRESS.md`, run the full quality gate, inspect secrets and diffs, commit coherently, then Push normally when authentication and remote state permit.
