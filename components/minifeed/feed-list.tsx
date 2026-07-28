"use client";

import { useState, useTransition } from "react";
import { LoaderCircle, Plus } from "lucide-react";

import { loadMoreFeed } from "@/app/actions/feed";
import { PostCard } from "@/components/minifeed/post-card";
import { Button } from "@/components/ui/button";
import { mergeFeedPosts } from "@/lib/minifeed/feed";
import type { FeedPage } from "@/lib/minifeed/types";

type FeedListProps = {
  initialPage: FeedPage;
};

export function FeedList({ initialPage }: FeedListProps) {
  const [posts, setPosts] = useState(initialPage.posts);
  const [nextCursor, setNextCursor] = useState(initialPage.nextCursor);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleLoadMore = () => {
    if (!nextCursor || isPending) {
      return;
    }

    setError(null);
    startTransition(async () => {
      try {
        const result = await loadMoreFeed(nextCursor);

        if (!result.ok) {
          setError(result.message);
          return;
        }

        setPosts((current) => mergeFeedPosts(current, result.page.posts));
        setNextCursor(result.page.nextCursor);
        setAnnouncement(
          `게시물 ${result.page.posts.length}개를 더 불러왔습니다.`,
        );
      } catch {
        setError(
          "다음 게시물을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
        );
      }
    });
  };

  return (
    <>
      <div className="divide-y border-y" aria-busy={isPending}>
        {posts.map((post, index) => (
          <PostCard key={post.id} post={post} priority={index === 0} />
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      {error ? (
        <p className="mt-5 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      {nextCursor ? (
        <div className="flex justify-center py-8">
          <Button
            type="button"
            variant="outline"
            className="h-11 min-w-32"
            disabled={isPending}
            onClick={handleLoadMore}
          >
            {isPending ? (
              <LoaderCircle className="animate-spin motion-reduce:animate-none" />
            ) : (
              <Plus />
            )}
            {isPending ? "불러오는 중" : "더 보기"}
          </Button>
        </div>
      ) : posts.length > 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          모든 게시물을 확인했습니다.
        </p>
      ) : null}
    </>
  );
}
