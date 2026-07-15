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
