"use client";

import { useActionState, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";

import { createComment } from "@/app/actions/comments";
import { Button } from "@/components/ui/button";
import type { CommentFormState } from "@/lib/minifeed/types";
import {
  COMMENT_MAX_LENGTH,
  validateCommentBody,
} from "@/lib/minifeed/validation";

const initialState: CommentFormState = {
  status: "idle",
  message: "",
  body: "",
  resetKey: 0,
};

export function CommentForm({ postId }: { postId: string }) {
  const [state, formAction, isPending] = useActionState(
    createComment,
    initialState,
  );
  const [clientError, setClientError] = useState<string | null>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const formData = new FormData(event.currentTarget);
    const validation = validateCommentBody(formData.get("body"));

    if (!validation.ok) {
      event.preventDefault();
      setClientError(validation.message);
      return;
    }

    setClientError(null);
  };

  const errorMessage =
    clientError ?? (state.status === "error" ? state.message : null);

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="border-y py-5"
      aria-label="댓글 작성"
    >
      <input type="hidden" name="postId" value={postId} />
      <label htmlFor="comment-body" className="text-sm font-semibold">
        댓글 작성
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end">
        <textarea
          key={state.resetKey}
          id="comment-body"
          name="body"
          rows={3}
          minLength={1}
          maxLength={COMMENT_MAX_LENGTH}
          required
          disabled={isPending}
          defaultValue={state.body}
          aria-invalid={Boolean(errorMessage)}
          aria-describedby="comment-message comment-limit"
          onInput={() => setClientError(null)}
          placeholder="댓글을 입력하세요"
          className="min-h-24 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-base shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        />
        <Button
          type="submit"
          className="h-11 shrink-0 sm:w-28"
          disabled={isPending}
        >
          {isPending ? (
            <LoaderCircle className="animate-spin motion-reduce:animate-none" />
          ) : (
            <Send />
          )}
          {isPending ? "등록 중" : "등록"}
        </Button>
      </div>
      <div className="mt-2 flex min-h-5 items-start justify-between gap-4">
        <p
          id="comment-message"
          className={
            errorMessage
              ? "text-sm text-destructive"
              : "text-sm text-primary"
          }
          role={errorMessage ? "alert" : undefined}
          aria-live="polite"
        >
          {errorMessage ?? (state.status === "success" ? state.message : "")}
        </p>
        <p id="comment-limit" className="shrink-0 text-xs text-muted-foreground">
          최대 {COMMENT_MAX_LENGTH}자
        </p>
      </div>
    </form>
  );
}
