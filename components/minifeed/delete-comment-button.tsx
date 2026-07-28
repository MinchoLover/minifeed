import { deleteComment } from "@/app/actions/comments";
import { DeleteCommentButtonClient } from "@/components/minifeed/delete-comment-button-client";

export function DeleteCommentButton({
  postId,
  commentId,
}: {
  postId: string;
  commentId: string;
}) {
  return (
    <DeleteCommentButtonClient
      action={deleteComment.bind(null, postId, commentId)}
    />
  );
}
