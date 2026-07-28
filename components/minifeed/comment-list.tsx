import { Avatar } from "@/components/minifeed/avatar";
import { DeleteCommentButton } from "@/components/minifeed/delete-comment-button";
import { formatPostDate, formatUsername } from "@/lib/minifeed/format";
import type { PostComment } from "@/lib/minifeed/types";

export function CommentList({ comments }: { comments: PostComment[] }) {
  return (
    <ol className="divide-y" aria-label="댓글 목록">
      {comments.map((comment) => {
        const username = formatUsername(comment.authorUsername);

        return (
          <li
            key={comment.id}
            className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-3 py-4"
            data-testid="comment"
            data-comment-id={comment.id}
          >
            <Avatar
              name={username}
              imageUrl={comment.authorAvatarUrl}
              className="h-10 w-10"
            />
            <div className="min-w-0">
              <div className="flex min-h-10 items-start">
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="truncate text-sm font-semibold">{username}</p>
                  <time
                    className="text-xs text-muted-foreground"
                    dateTime={comment.createdAt}
                  >
                    {formatPostDate(comment.createdAt)}
                  </time>
                </div>
                {comment.isOwner ? (
                  <DeleteCommentButton
                    postId={comment.postId}
                    commentId={comment.id}
                  />
                ) : null}
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6">
                {comment.body}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
