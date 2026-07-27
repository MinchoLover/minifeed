import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CommentList } from "@/components/minifeed/comment-list";
import type { PostComment } from "@/lib/minifeed/types";

const ownedComment: PostComment = {
  id: "20000000-0000-4000-8000-000000000001",
  postId: "10000000-0000-4000-8000-000000000001",
  authorId: "30000000-0000-4000-8000-000000000001",
  authorUsername: "reader",
  authorAvatarUrl: null,
  body: "읽기 전용 댓글",
  createdAt: "2026-07-15T00:01:00.000Z",
  isOwner: true,
};

describe("CommentList read-only state", () => {
  it("never renders a delete control even when isOwner is true", () => {
    const markup = renderToStaticMarkup(
      createElement(CommentList, { comments: [ownedComment] }),
    );

    expect(markup).toContain("읽기 전용 댓글");
    expect(markup).not.toContain("댓글 삭제");
    expect(markup).not.toContain("button");
  });
});
