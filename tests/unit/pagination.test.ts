import { describe, expect, it } from "vitest";

import {
  decodeFeedCursor,
  encodeFeedCursor,
  FEED_FETCH_SIZE,
  FEED_PAGE_SIZE,
  InvalidFeedCursorError,
} from "@/lib/minifeed/pagination";

const cursor = {
  createdAt: "2026-07-15T00:00:00.000Z",
  id: "10000000-0000-4000-8000-000000000001",
};

describe("feed cursor", () => {
  it("round-trips a compound created_at and id cursor", () => {
    expect(decodeFeedCursor(encodeFeedCursor(cursor))).toEqual(cursor);
  });

  it.each([
    "",
    "not_base64!",
    Buffer.from("{}", "utf8").toString("base64url"),
    Buffer.from(
      JSON.stringify({ ...cursor, createdAt: "not-a-date" }),
      "utf8",
    ).toString("base64url"),
    Buffer.from(JSON.stringify({ ...cursor, id: "bad-id" }), "utf8").toString(
      "base64url",
    ),
  ])("rejects malformed cursor %s", (value) => {
    expect(() => decodeFeedCursor(value)).toThrow(InvalidFeedCursorError);
  });

  it("fetches one look-ahead row for each 10-item page", () => {
    expect(FEED_PAGE_SIZE).toBe(10);
    expect(FEED_FETCH_SIZE).toBe(11);
  });
});
