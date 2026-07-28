import Image from "next/image";
import Link from "next/link";
import { MessageCircle } from "lucide-react";

import { Avatar } from "@/components/minifeed/avatar";
import { formatPostDate, formatUsername } from "@/lib/minifeed/format";
import type { FeedPost } from "@/lib/minifeed/types";

type PostCardProps = {
  post: FeedPost;
  priority?: boolean;
};

export function PostCard({ post, priority = false }: PostCardProps) {
  const postHref = `/posts/${post.id}`;

  return (
    <article className="py-6" data-testid="feed-post" data-post-id={post.id}>
      <header className="mb-4 flex min-w-0 items-center gap-3">
        <Avatar name={post.authorName} imageUrl={post.authorAvatarUrl} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{post.authorName}</p>
          <p className="truncate text-xs text-muted-foreground">
            @{post.authorHandle}
          </p>
        </div>
        <time
          className="shrink-0 text-xs text-muted-foreground"
          dateTime={post.createdAt}
        >
          {formatPostDate(post.createdAt)}
        </time>
      </header>

      <Link
        href={postHref}
        className="group relative block aspect-[4/3] overflow-hidden rounded-md border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Image
          src={post.imageUrl}
          alt={post.imageAlt}
          fill
          priority={priority}
          sizes="(max-width: 672px) 100vw, 640px"
          className="object-cover transition-transform duration-200 motion-reduce:transition-none group-hover:scale-[1.01]"
        />
        <span className="sr-only">게시물 상세 보기</span>
      </Link>

      <div className="mt-4 space-y-3">
        <p className="whitespace-pre-wrap break-words text-sm leading-6">
          <span className="mr-2 font-semibold">{post.authorName}</span>
          {post.caption}
        </p>

        <Link
          href={`${postHref}#comments`}
          className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <MessageCircle aria-hidden="true" className="h-4 w-4" />
          댓글 {post.commentCount.toLocaleString("ko-KR")}개
        </Link>

        {post.recentComments.length > 0 ? (
          <ol className="space-y-1.5" aria-label="최근 댓글">
            {post.recentComments.map((comment) => (
              <li
                key={comment.id}
                className="break-words text-sm leading-5 text-muted-foreground"
              >
                <span className="mr-2 font-medium text-foreground">
                  {formatUsername(comment.authorUsername)}
                </span>
                {comment.body}
              </li>
            ))}
          </ol>
        ) : null}
      </div>
    </article>
  );
}
