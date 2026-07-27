import { describe, expect, it } from "vitest";

import { formatPostDate } from "@/lib/minifeed/format";

describe("formatPostDate", () => {
  it("formats a date deterministically in Asia/Seoul without locale day periods", () => {
    expect(formatPostDate("2026-07-14T23:40:00Z")).toBe(
      "2026. 7. 15. 08:40",
    );
  });
});
