import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, MessageCircle } from "lucide-react";

import { Avatar } from "@/components/minifeed/avatar";
import { CommentList } from "@/components/minifeed/comment-list";
import { formatPostDate } from "@/lib/minifeed/format";
import type { PostDetail as PostDetailType } from "@/lib/minifeed/types";

export function PostDetail({ post }: { post: PostDetailType }) {
  return (
    <>
      <Link
        href="/"
        className="mb-5 mt-6 inline-flex min-h-10 items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <ChevronLeft aria-hidden="true" />
        피드
      </Link>

      <article>
        <h1 className="sr-only">{post.authorName}의 게시물</h1>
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

        <div className="relative aspect-[4/3] overflow-hidden rounded-md border bg-muted">
          <Image
            src={post.imageUrl}
            alt={post.imageAlt}
            fill
            priority
            sizes="(max-width: 672px) 100vw, 640px"
            className="object-cover"
          />
        </div>

        <p className="py-5 text-sm leading-6">
          <span className="mr-2 font-semibold">{post.authorName}</span>
          {post.caption}
        </p>
      </article>

      <section id="comments" aria-labelledby="comments-title" className="pb-12">
        <div className="flex items-center gap-2 border-t pt-6">
          <MessageCircle aria-hidden="true" className="h-5 w-5" />
          <h2 id="comments-title" className="text-lg font-semibold">
            댓글 {post.comments.length}개
          </h2>
        </div>

        <div className="my-5 rounded-md border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          댓글 작성 기능은 백엔드 인증 구현 후 제공됩니다.
        </div>

        {post.comments.length > 0 ? (
          <CommentList comments={post.comments} />
        ) : (
          <div className="py-12 text-center" role="status">
            <p className="font-medium">아직 댓글이 없습니다</p>
            <p className="mt-1 text-sm text-muted-foreground">
              댓글 작성 기능은 추후 제공됩니다.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
