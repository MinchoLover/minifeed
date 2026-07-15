import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { Json } from "@/lib/supabase/database.types";
import {
  decodeFeedCursor,
  encodeFeedCursor,
  FEED_FETCH_SIZE,
  FEED_PAGE_SIZE,
} from "@/lib/minifeed/pagination";
import type { FeedPage, FeedPost, RecentComment } from "@/lib/minifeed/types";
import type { PostDetail, PostComment } from "@/lib/minifeed/types";
import { isUuid } from "@/lib/minifeed/validation";

export class MiniFeedReadError extends Error {
  constructor(public readonly code: "invalid-cursor" | "query-failed") {
    super(code);
    this.name = "MiniFeedReadError";
  }
}

function isRecord(value: Json): value is { [key: string]: Json | undefined } {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseRecentComments(value: Json): RecentComment[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((comment) => {
    if (
      !isRecord(comment) ||
      typeof comment.id !== "string" ||
      typeof comment.body !== "string" ||
      typeof comment.created_at !== "string" ||
      typeof comment.author_username !== "string"
    ) {
      return [];
    }

    return [
      {
        id: comment.id,
        body: comment.body,
        createdAt: comment.created_at,
        authorUsername: comment.author_username,
      },
    ];
  });
}

export async function getFeedPage(cursorValue?: string): Promise<FeedPage> {
  let cursor: ReturnType<typeof decodeFeedCursor> | null = null;

  if (cursorValue) {
    try {
      cursor = decodeFeedCursor(cursorValue);
    } catch {
      throw new MiniFeedReadError("invalid-cursor");
    }
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_feed_posts", {
    p_cursor_created_at: cursor?.createdAt ?? null,
    p_cursor_id: cursor?.id ?? null,
    p_limit: FEED_FETCH_SIZE,
  });

  if (error) {
    console.error("MiniFeed feed query failed", { code: error.code });
    throw new MiniFeedReadError("query-failed");
  }

  const rows = data ?? [];
  const pageRows = rows.slice(0, FEED_PAGE_SIZE);
  const posts: FeedPost[] = pageRows.map((row) => ({
    id: row.id,
    authorName: row.author_name,
    authorHandle: row.author_handle,
    authorAvatarUrl: row.author_avatar_url,
    imageUrl: row.image_url,
    imageAlt: row.image_alt,
    caption: row.caption,
    createdAt: row.created_at,
    commentCount: Number(row.comment_count),
    recentComments: parseRecentComments(row.recent_comments),
  }));

  const lastPost = posts.at(-1);
  const nextCursor =
    rows.length > FEED_PAGE_SIZE && lastPost
      ? encodeFeedCursor({ createdAt: lastPost.createdAt, id: lastPost.id })
      : null;

  return { posts, nextCursor };
}

type CommentAuthor = {
  avatar_url: string | null;
  username: string;
};

function getCommentAuthor(
  value: CommentAuthor | CommentAuthor[] | null,
): CommentAuthor | null {
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

export async function getPostDetail(postId: string): Promise<PostDetail | null> {
  if (!isUuid(postId)) {
    return null;
  }

  const supabase = await createClient();
  const postResult = await supabase
    .from("posts")
    .select(
      "id, author_name, author_handle, author_avatar_url, image_url, image_alt, caption, created_at",
    )
    .eq("id", postId)
    .maybeSingle();

  if (postResult.error) {
    console.error("MiniFeed post query failed", {
      code: postResult.error.code,
    });
    throw new MiniFeedReadError("query-failed");
  }

  if (!postResult.data) {
    return null;
  }

  const { data: commentRows, error: commentsError } = await supabase
    .from("comments")
    .select(
      "id, post_id, author_id, body, created_at, author:profiles!comments_author_id_fkey(username, avatar_url)",
    )
    .eq("post_id", postId)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (commentsError) {
    console.error("MiniFeed comment query failed", {
      code: commentsError.code,
    });
    throw new MiniFeedReadError("query-failed");
  }

  let viewerId: string | null = null;

  try {
    const claimsResult = await supabase.auth.getClaims();
    viewerId =
      claimsResult.error || typeof claimsResult.data?.claims?.sub !== "string"
        ? null
        : claimsResult.data.claims.sub;
  } catch {
    // Public post and comment reads remain available if identity lookup fails.
  }

  const comments: PostComment[] = (commentRows ?? []).map((comment) => {
    const author = getCommentAuthor(comment.author);

    return {
      id: comment.id,
      postId: comment.post_id,
      authorId: comment.author_id,
      authorUsername:
        author?.username ??
        `guest-${comment.author_id.replaceAll("-", "").slice(0, 6)}`,
      authorAvatarUrl: author?.avatar_url ?? null,
      body: comment.body,
      createdAt: comment.created_at,
      isOwner: viewerId === comment.author_id,
    };
  });

  return {
    id: postResult.data.id,
    authorName: postResult.data.author_name,
    authorHandle: postResult.data.author_handle,
    authorAvatarUrl: postResult.data.author_avatar_url,
    imageUrl: postResult.data.image_url,
    imageAlt: postResult.data.image_alt,
    caption: postResult.data.caption,
    createdAt: postResult.data.created_at,
    comments,
  };
}
