import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  getFeedPage,
  getMiniFeedApiUrl,
  getPostDetail,
  MiniFeedConfigurationError,
} from "@/lib/minifeed/data";
import { hasMiniFeedApiUrl } from "@/lib/minifeed/env";
import type {
  FeedApiPage,
  FeedPost,
  PostDetail,
} from "@/lib/minifeed/types";

const POST_ID = "10000000-0000-4000-8000-000000000001";
const COMMENT_ID = "20000000-0000-4000-8000-000000000001";
const AUTHOR_ID = "30000000-0000-4000-8000-000000000001";

const feedPost: FeedPost = {
  id: POST_ID,
  authorName: "미니",
  authorHandle: "mini",
  authorAvatarUrl: null,
  imageUrl: "/posts/morning-bakery.jpg",
  imageAlt: "아침 빵집",
  caption: "좋은 아침입니다.",
  createdAt: "2026-07-15T00:00:00.000Z",
  commentCount: 1,
  recentComments: [
    {
      id: COMMENT_ID,
      body: "반가워요.",
      createdAt: "2026-07-15T00:01:00.000Z",
      authorUsername: "reader",
    },
  ],
};

const postDetail: PostDetail = {
  id: POST_ID,
  authorName: "미니",
  authorHandle: "mini",
  authorAvatarUrl: null,
  imageUrl: "/posts/morning-bakery.jpg",
  imageAlt: "아침 빵집",
  caption: "좋은 아침입니다.",
  createdAt: "2026-07-15T00:00:00.000Z",
  comments: [
    {
      id: COMMENT_ID,
      postId: POST_ID,
      authorId: AUTHOR_ID,
      authorUsername: "reader",
      authorAvatarUrl: null,
      body: "반가워요.",
      createdAt: "2026-07-15T00:01:00.000Z",
      isOwner: true,
    },
  ],
};

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function feedPage(overrides: Partial<FeedApiPage> = {}): FeedApiPage {
  return {
    items: [feedPost],
    hasNext: true,
    nextCursor: "backend-owned-cursor",
    ...overrides,
  };
}

describe("MiniFeed Spring API data boundary", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv("MINIFEED_API_URL", "http://127.0.0.1:8080");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("requests the first feed page and maps API items to UI posts", async () => {
    fetchMock.mockResolvedValue(jsonResponse(feedPage()));

    await expect(getFeedPage()).resolves.toEqual({
      posts: [feedPost],
      nextCursor: "backend-owned-cursor",
    });

    const [input, init] = fetchMock.mock.calls[0];
    expect(String(input)).toBe("http://127.0.0.1:8080/api/v1/posts");
    expect(init).toMatchObject({
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
  });

  it("passes an opaque cursor unchanged through URLSearchParams", async () => {
    const cursor = "opaque+/=?&backend-token";
    fetchMock.mockResolvedValue(
      jsonResponse(feedPage({ hasNext: false, nextCursor: null })),
    );

    await getFeedPage(cursor);

    const [input] = fetchMock.mock.calls[0];
    const requestedUrl = new URL(String(input));
    expect(requestedUrl.pathname).toBe("/api/v1/posts");
    expect(requestedUrl.searchParams.get("cursor")).toBe(cursor);
  });

  it("forces the UI cursor to null when hasNext is false", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        feedPage({
          hasNext: false,
          nextCursor: "ignored-backend-cursor",
        }),
      ),
    );

    await expect(getFeedPage()).resolves.toMatchObject({ nextCursor: null });
  });

  it("rejects a page that has a next page without a cursor", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(feedPage({ hasNext: true, nextCursor: null })),
    );

    await expect(getFeedPage()).rejects.toMatchObject({
      code: "query-failed",
    });
  });

  it("rejects an API page containing more than 10 posts", async () => {
    const items = Array.from({ length: 11 }, (_, index) => ({
      ...feedPost,
      id: `10000000-0000-4000-8000-${String(index + 1).padStart(12, "0")}`,
    }));
    fetchMock.mockResolvedValue(jsonResponse(feedPage({ items })));

    await expect(getFeedPage()).rejects.toMatchObject({
      code: "query-failed",
    });
  });

  it("maps a feed 400 response to invalid-cursor without exposing detail", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          title: "Bad Request",
          detail: "jdbc:postgresql://secret-host/internal failure",
        },
        400,
      ),
    );

    await expect(getFeedPage("opaque")).rejects.toMatchObject({
      code: "invalid-cursor",
    });
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(
      "secret-host",
    );
  });

  it("maps a feed 500 response to query-failed", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ title: "Internal Server Error" }, 500),
    );

    await expect(getFeedPage()).rejects.toMatchObject({
      code: "query-failed",
    });
  });

  it("does not log a sensitive ProblemDetail title", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({ title: "Password token leaked" }, 500),
    );

    await expect(getFeedPage()).rejects.toMatchObject({
      code: "query-failed",
    });
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(
      "Password token leaked",
    );
  });

  it("rejects external post images at the API boundary", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        feedPage({
          items: [{ ...feedPost, imageUrl: "https://images.example/post.jpg" }],
        }),
      ),
    );

    await expect(getFeedPage()).rejects.toMatchObject({
      code: "query-failed",
    });
  });

  it("returns a valid post detail response", async () => {
    fetchMock.mockResolvedValue(jsonResponse(postDetail));

    await expect(getPostDetail(POST_ID)).resolves.toEqual(postDetail);

    const [input] = fetchMock.mock.calls[0];
    expect(String(input)).toBe(
      `http://127.0.0.1:8080/api/v1/posts/${POST_ID}`,
    );
  });

  it("maps a detail 404 response to null", async () => {
    fetchMock.mockResolvedValue(jsonResponse({ title: "Not Found" }, 404));

    await expect(getPostDetail(POST_ID)).resolves.toBeNull();
  });

  it("maps a detail network failure to query-failed", async () => {
    fetchMock.mockRejectedValue(new TypeError("connection refused"));

    await expect(getPostDetail(POST_ID)).rejects.toMatchObject({
      code: "query-failed",
    });
  });

  it("returns null for an invalid local UUID without calling the API", async () => {
    await expect(getPostDetail("not-a-uuid")).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("raises an explicit configuration error when the API URL is missing", () => {
    vi.stubEnv("MINIFEED_API_URL", "");

    expect(hasMiniFeedApiUrl()).toBe(false);
    expect(() => getMiniFeedApiUrl()).toThrow(MiniFeedConfigurationError);
    expect(() => getMiniFeedApiUrl()).toThrow(
      expect.objectContaining({ code: "missing-api-url" }),
    );
  });

  it.each([
    "not-a-url",
    "ftp://127.0.0.1:8080",
    "http://user:password@127.0.0.1:8080",
  ])("rejects an unsafe API base URL: %s", (value) => {
    vi.stubEnv("MINIFEED_API_URL", value);

    expect(() => getMiniFeedApiUrl()).toThrow(
      expect.objectContaining({ code: "invalid-api-url" }),
    );
  });

  it("maps an invalid JSON response to query-failed", async () => {
    fetchMock.mockResolvedValue(
      new Response("{", {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(getFeedPage()).rejects.toMatchObject({
      code: "query-failed",
    });
  });

  it("accepts a trailing slash without changing endpoint resolution", async () => {
    vi.stubEnv("MINIFEED_API_URL", "http://127.0.0.1:8080/");
    fetchMock.mockResolvedValue(
      jsonResponse(feedPage({ hasNext: false, nextCursor: null })),
    );

    await getFeedPage();

    expect(String(fetchMock.mock.calls[0][0])).toBe(
      "http://127.0.0.1:8080/api/v1/posts",
    );
  });
});
