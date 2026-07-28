import { createComment } from "@/app/actions/comments";
import { CommentFormClient } from "@/components/minifeed/comment-form-client";
import { getGuestUsername } from "@/lib/minifeed/guest";

export async function CommentForm({ postId }: { postId: string }) {
  const action = createComment.bind(null, postId);
  const initialAuthorUsername = await getGuestUsername();

  return (
    <CommentFormClient
      action={action}
      initialAuthorUsername={initialAuthorUsername}
    />
  );
}
