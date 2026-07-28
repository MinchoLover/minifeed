import "server-only";

import type {
  FeedApiPage,
  FeedPage,
  FeedPost,
  PostComment,
  PostDetail,
  RecentComment,
} from "@/lib/minifeed/types";
import { isUuid } from "@/lib/minifeed/validation";

const API_REQUEST_TIMEOUT_MS = 5_000;
const FEED_API_MAX_ITEMS = 10;

export class MiniFeedConfigurationError extends Error {
  constructor(public readonly code: "missing-api-url" | "invalid-api-url") {
    super(code);
    this.name = "MiniFeedConfigurationError";
  }
}

export class MiniFeedReadError extends Error {
  constructor(public readonly code: "invalid-cursor" | "query-failed") {
    super(code);
    this.name = "MiniFeedReadError";
  }
}

type ApiFieldErrors = Partial<Record<"authorUsername" | "body", true>>;

export class MiniFeedApiError extends Error {
  constructor(
    public readonly status: number | null,
    public readonly fieldErrors: ApiFieldErrors = {},
  ) {
    super("MiniFeed API request failed");
    this.name = "MiniFeedApiError";
  }
}

class InvalidApiPayloadError extends Error {
  constructor() {
    super("Invalid MiniFeed API payload");
    this.name = "InvalidApiPayloadError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isIsoDateString(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

function isLocalPostImageUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\/posts\/[^/?#]+\.(?:jpe?g|png|webp)$/i.test(value)
  );
}

function isRecentComment(value: unknown): value is RecentComment {
  return (
    isRecord(value) &&
    isUuid(value.id) &&
    typeof value.body === "string" &&
    isIsoDateString(value.createdAt) &&
    typeof value.authorUsername === "string"
  );
}

function isFeedPost(value: unknown): value is FeedPost {
  return (
    isRecord(value) &&
    isUuid(value.id) &&
    typeof value.authorName === "string" &&
    typeof value.authorHandle === "string" &&
    isNullableString(value.authorAvatarUrl) &&
    isLocalPostImageUrl(value.imageUrl) &&
    typeof value.imageAlt === "string" &&
    typeof value.caption === "string" &&
    isIsoDateString(value.createdAt) &&
    typeof value.commentCount === "number" &&
    Number.isInteger(value.commentCount) &&
    value.commentCount >= 0 &&
    Array.isArray(value.recentComments) &&
    value.recentComments.every(isRecentComment)
  );
}

function isPostComment(value: unknown): value is PostComment {
  return (
    isRecord(value) &&
    isUuid(value.id) &&
    isUuid(value.postId) &&
    isUuid(value.authorId) &&
    typeof value.authorUsername === "string" &&
    isNullableString(value.authorAvatarUrl) &&
    typeof value.body === "string" &&
    isIsoDateString(value.createdAt) &&
    typeof value.isOwner === "boolean"
  );
}

function isPostDetail(value: unknown): value is PostDetail {
  return (
    isRecord(value) &&
    isUuid(value.id) &&
    typeof value.authorName === "string" &&
    typeof value.authorHandle === "string" &&
    isNullableString(value.authorAvatarUrl) &&
    isLocalPostImageUrl(value.imageUrl) &&
    typeof value.imageAlt === "string" &&
    typeof value.caption === "string" &&
    isIsoDateString(value.createdAt) &&
    Array.isArray(value.comments) &&
    value.comments.every(isPostComment)
  );
}

function parseFeedApiPage(value: unknown): FeedApiPage {
  if (
    !isRecord(value) ||
    !Array.isArray(value.items) ||
    value.items.length > FEED_API_MAX_ITEMS ||
    !value.items.every(isFeedPost) ||
    typeof value.hasNext !== "boolean" ||
    !isNullableString(value.nextCursor)
  ) {
    throw new InvalidApiPayloadError();
  }

  if (
    value.hasNext &&
    (value.nextCursor === null || value.nextCursor.length === 0)
  ) {
    throw new InvalidApiPayloadError();
  }

  return {
    items: value.items,
    hasNext: value.hasNext,
    nextCursor: value.nextCursor,
  };
}

function safeProblemTitle(value: unknown) {
  if (!isRecord(value) || typeof value.title !== "string") {
    return undefined;
  }

  const title = value.title.trim();

  if (
    title.length === 0 ||
    title.length > 120 ||
    /[\r\n]/.test(title) ||
    /(?:https?:\/\/|jdbc:|[a-z_$][\w$]*\.(?:java|kt):\d+|(?:org|com)\.)/i.test(
      title,
    ) ||
    /\b(?:authorization|cookie|password|passwd|secret|stack\s*trace|token)\b/i.test(
      title,
    )
  ) {
    return undefined;
  }

  return title;
}

function problemFieldErrors(value: unknown): ApiFieldErrors {
  if (!isRecord(value) || !isRecord(value.errors)) {
    return {};
  }

  return {
    ...(Object.hasOwn(value.errors, "authorUsername")
      ? { authorUsername: true }
      : {}),
    ...(Object.hasOwn(value.errors, "body") ? { body: true } : {}),
  };
}

function logInvalidPayload(url: URL) {
  console.error("MiniFeed API response validation failed", {
    status: 200,
    endpoint: url.pathname,
  });
}

export function getMiniFeedApiUrl() {
  const value = process.env.MINIFEED_API_URL?.trim();

  if (!value) {
    throw new MiniFeedConfigurationError("missing-api-url");
  }

  try {
    const url = new URL(value);

    if (
      (url.protocol !== "http:" && url.protocol !== "https:") ||
      url.username ||
      url.password
    ) {
      throw new Error("Unsupported MiniFeed API URL");
    }

    url.hash = "";
    url.search = "";
    return url;
  } catch {
    throw new MiniFeedConfigurationError("invalid-api-url");
  }
}

type ApiFetchOptions = {
  method?: "DELETE" | "GET" | "POST";
  body?: string;
  guestId?: string;
  expectJson?: boolean;
};

export async function apiFetch(
  url: URL,
  {
    method = "GET",
    body,
    guestId,
    expectJson = true,
  }: ApiFetchOptions = {},
): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(guestId ? { "X-Guest-Id": guestId } : {}),
      },
      ...(body ? { body } : {}),
      cache: "no-store",
      signal: AbortSignal.timeout(API_REQUEST_TIMEOUT_MS),
    });
  } catch {
    console.error("MiniFeed API request failed", {
      endpoint: url.pathname,
      failure: "network",
    });
    throw new MiniFeedApiError(null);
  }

  if (!response.ok) {
    let title: string | undefined;
    let fieldErrors: ApiFieldErrors = {};

    try {
      const problem = await response.json();
      title = safeProblemTitle(problem);
      fieldErrors = problemFieldErrors(problem);
    } catch {
      // The response body is intentionally not logged.
    }

    console.error("MiniFeed API request failed", {
      status: response.status,
      endpoint: url.pathname,
      ...(title ? { title } : {}),
    });
    throw new MiniFeedApiError(response.status, fieldErrors);
  }

  if (!expectJson) {
    return undefined;
  }

  try {
    return await response.json();
  } catch {
    console.error("MiniFeed API response parsing failed", {
      status: response.status,
      endpoint: url.pathname,
    });
    throw new MiniFeedApiError(response.status);
  }
}

export async function getFeedPage(cursor?: string): Promise<FeedPage> {
  const url = new URL("/api/v1/posts", getMiniFeedApiUrl());

  if (cursor !== undefined) {
    url.searchParams.set("cursor", cursor);
  }

  try {
    const page = parseFeedApiPage(await apiFetch(url));

    return {
      posts: page.items,
      nextCursor: page.hasNext ? page.nextCursor : null,
    };
  } catch (error) {
    if (error instanceof MiniFeedConfigurationError) {
      throw error;
    }

    if (error instanceof MiniFeedApiError && error.status === 400) {
      throw new MiniFeedReadError("invalid-cursor");
    }

    if (error instanceof InvalidApiPayloadError) {
      logInvalidPayload(url);
    }

    throw new MiniFeedReadError("query-failed");
  }
}

export async function getPostDetail(
  postId: string,
  guestId?: string,
): Promise<PostDetail | null> {
  if (!isUuid(postId)) {
    return null;
  }

  const url = new URL(
    `/api/v1/posts/${encodeURIComponent(postId)}`,
    getMiniFeedApiUrl(),
  );

  try {
    const detail = await apiFetch(url, { guestId });

    if (!isPostDetail(detail)) {
      throw new InvalidApiPayloadError();
    }

    return detail;
  } catch (error) {
    if (error instanceof MiniFeedConfigurationError) {
      throw error;
    }

    if (
      error instanceof MiniFeedApiError &&
      (error.status === 400 || error.status === 404)
    ) {
      return null;
    }

    if (error instanceof InvalidApiPayloadError) {
      logInvalidPayload(url);
    }

    throw new MiniFeedReadError("query-failed");
  }
}

export async function createPostComment(
  postId: string,
  guestId: string,
  input: { authorUsername: string; body: string },
): Promise<PostComment> {
  const url = new URL(
    `/api/v1/posts/${encodeURIComponent(postId)}/comments`,
    getMiniFeedApiUrl(),
  );
  const result = await apiFetch(url, {
    method: "POST",
    guestId,
    body: JSON.stringify(input),
  });

  if (!isPostComment(result)) {
    logInvalidPayload(url);
    throw new MiniFeedApiError(500);
  }

  return result;
}

export async function deletePostComment(
  postId: string,
  commentId: string,
  guestId: string,
) {
  const url = new URL(
    `/api/v1/posts/${encodeURIComponent(postId)}/comments/${encodeURIComponent(commentId)}`,
    getMiniFeedApiUrl(),
  );

  await apiFetch(url, {
    method: "DELETE",
    guestId,
    expectJson: false,
  });
}
