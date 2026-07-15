import { describe, expect, it } from "vitest";

import {
  COMMENT_MAX_LENGTH,
  isUuid,
  validateCommentBody,
} from "@/lib/minifeed/validation";

describe("validateCommentBody", () => {
  it("trims a valid comment", () => {
    expect(validateCommentBody("  반가워요  ")).toEqual({
      ok: true,
      body: "반가워요",
    });
  });

  it.each([undefined, null, 42])("rejects non-string input", (value) => {
    expect(validateCommentBody(value).ok).toBe(false);
  });

  it("rejects whitespace-only input", () => {
    expect(validateCommentBody(" \n\t ")).toMatchObject({ ok: false });
  });

  it("accepts exactly 200 Unicode characters", () => {
    const value = "가".repeat(COMMENT_MAX_LENGTH);

    expect(validateCommentBody(value)).toEqual({ ok: true, body: value });
  });

  it("rejects more than 200 Unicode characters", () => {
    expect(validateCommentBody("가".repeat(COMMENT_MAX_LENGTH + 1))).toEqual({
      ok: false,
      message: "댓글은 200자까지 입력할 수 있습니다.",
    });
  });
});

describe("isUuid", () => {
  it("accepts supported UUID versions and rejects malformed identifiers", () => {
    expect(isUuid("10000000-0000-4000-8000-000000000001")).toBe(true);
    expect(isUuid("not-a-uuid")).toBe(false);
    expect(isUuid(123)).toBe(false);
  });
});
