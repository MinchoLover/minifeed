import { describe, expect, it } from "vitest";

import { mergeFeedPosts } from "@/lib/minifeed/feed";
import type { FeedPost } from "@/lib/minifeed/types";

function post(id: string): FeedPost {
  return {
    id,
    authorName: "작성자",
    authorHandle: "author",
    authorAvatarUrl: null,
    imageUrl: "/posts/morning-bakery.jpg",
    imageAlt: "테스트 이미지",
    caption: "테스트 게시물",
    createdAt: "2026-07-15T00:00:00.000Z",
    commentCount: 0,
    recentComments: [],
  };
}

describe("mergeFeedPosts", () => {
  it("appends unseen posts while keeping the existing order", () => {
    const result = mergeFeedPosts(
      [post("first"), post("second")],
      [post("third"), post("fourth")],
    );

    expect(result.map(({ id }) => id)).toEqual([
      "first",
      "second",
      "third",
      "fourth",
    ]);
  });

  it("deduplicates posts returned across page boundaries", () => {
    const result = mergeFeedPosts(
      [post("first"), post("second")],
      [post("second"), post("third"), post("third")],
    );

    expect(result.map(({ id }) => id)).toEqual(["first", "second", "third"]);
  });
});
