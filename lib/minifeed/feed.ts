import type { FeedPost } from "@/lib/minifeed/types";

export function mergeFeedPosts(
  currentPosts: FeedPost[],
  incomingPosts: FeedPost[],
) {
  const seenIds = new Set(currentPosts.map((post) => post.id));
  const merged = [...currentPosts];

  for (const post of incomingPosts) {
    if (!seenIds.has(post.id)) {
      seenIds.add(post.id);
      merged.push(post);
    }
  }

  return merged;
}
