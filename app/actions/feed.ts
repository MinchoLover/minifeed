"use server";

import { getFeedPage } from "@/lib/minifeed/data";
import type { FeedActionResult } from "@/lib/minifeed/types";

export async function loadMoreFeed(cursor: string): Promise<FeedActionResult> {
  if (typeof cursor !== "string" || cursor.length === 0) {
    return {
      ok: false,
      message: "다음 게시물을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  try {
    return { ok: true, page: await getFeedPage(cursor) };
  } catch {
    return {
      ok: false,
      message: "다음 게시물을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }
}
