import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

const migration = readFileSync(
  new URL(
    "../../supabase/migrations/20260715180000_create_minifeed.sql",
    import.meta.url,
  ),
  "utf8",
);

describe("database security contract", () => {
  it("enables RLS on every client-readable table", () => {
    expect(migration).toMatch(
      /alter table public\.profiles enable row level security/,
    );
    expect(migration).toMatch(/alter table public\.posts enable row level security/);
    expect(migration).toMatch(
      /alter table public\.comments enable row level security/,
    );
  });

  it("binds comment inserts and deletes to auth.uid()", () => {
    expect(migration).toMatch(
      /create policy comments_insert_own[\s\S]*with check \([\s\S]*author_id = \(select auth\.uid\(\)\)/,
    );
    expect(migration).toMatch(
      /create policy comments_delete_own[\s\S]*using \(author_id = \(select auth\.uid\(\)\)\)/,
    );
  });

  it("creates a profile after each managed auth user is inserted", () => {
    expect(migration).toMatch(
      /create trigger minifeed_create_profile[\s\S]*after insert on auth\.users/,
    );
  });

  it("enforces trimmed comments with a 1 to 200 character length", () => {
    expect(migration).toContain("body = btrim(body)");
    expect(migration).toContain("char_length(body) between 1 and 200");
  });
});
