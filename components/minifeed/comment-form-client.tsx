"use client";

import { useActionState, useState } from "react";
import { LoaderCircle, Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CommentFormState } from "@/lib/minifeed/types";
import {
  COMMENT_MAX_LENGTH,
  validateAuthorUsername,
  validateCommentBody,
} from "@/lib/minifeed/validation";

const createInitialState = (authorUsername: string): CommentFormState => ({
  status: "idle",
  message: "",
  body: "",
  authorUsername,
  fieldErrors: {},
  resetKey: 0,
});

type CommentFormClientProps = {
  action: (
    previousState: CommentFormState,
    formData: FormData,
  ) => Promise<CommentFormState>;
  initialAuthorUsername: string;
};

export function CommentFormClient({
  action,
  initialAuthorUsername,
}: CommentFormClientProps) {
  const [state, formAction, isPending] = useActionState(
    action,
    createInitialState(initialAuthorUsername),
  );
  const [clientErrors, setClientErrors] = useState<
    CommentFormState["fieldErrors"]
  >({});

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    if (isPending) {
      event.preventDefault();
      return;
    }

    const formData = new FormData(event.currentTarget);
    const usernameValidation = validateAuthorUsername(
      formData.get("authorUsername"),
    );
    const bodyValidation = validateCommentBody(formData.get("body"));
    const fieldErrors = {
      ...(!usernameValidation.ok
        ? { authorUsername: usernameValidation.message }
        : {}),
      ...(!bodyValidation.ok ? { body: bodyValidation.message } : {}),
    };

    if (Object.keys(fieldErrors).length > 0) {
      event.preventDefault();
      setClientErrors(fieldErrors);
      return;
    }

    setClientErrors({});
  };

  const fieldErrors = {
    ...state.fieldErrors,
    ...clientErrors,
  };
  const hasError = Boolean(fieldErrors.authorUsername || fieldErrors.body);

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      className="border-y py-5"
      aria-label="댓글 작성"
    >
      <div className="grid gap-3 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_auto] sm:items-end">
        <div>
          <label htmlFor="author-username" className="text-sm font-semibold">
            사용자 이름
          </label>
          <input
            key={`username-${state.resetKey}`}
            id="author-username"
            name="authorUsername"
            type="text"
            minLength={3}
            maxLength={40}
            pattern="[a-z0-9][a-z0-9_-]{2,39}"
            required
            disabled={isPending}
            defaultValue={state.authorUsername}
            aria-invalid={Boolean(fieldErrors.authorUsername)}
            aria-describedby="author-username-message"
            onInput={() =>
              setClientErrors((current) => ({
                ...current,
                authorUsername: undefined,
              }))
            }
            placeholder="my_guest"
            className="mt-2 h-11 w-full rounded-md border border-input bg-background px-3 text-base shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          />
          <p
            id="author-username-message"
            className="mt-1 min-h-5 text-xs text-destructive"
            role={fieldErrors.authorUsername ? "alert" : undefined}
          >
            {fieldErrors.authorUsername ?? "영문 소문자·숫자·_·-, 3~40자"}
          </p>
        </div>
        <div>
          <label htmlFor="comment-body" className="text-sm font-semibold">
            댓글 작성
          </label>
          <textarea
            key={`body-${state.resetKey}`}
            id="comment-body"
            name="body"
            rows={3}
            minLength={1}
            maxLength={COMMENT_MAX_LENGTH}
            required
            disabled={isPending}
            defaultValue={state.body}
            aria-invalid={Boolean(fieldErrors.body)}
            aria-describedby="comment-message comment-limit"
            onInput={() =>
              setClientErrors((current) => ({ ...current, body: undefined }))
            }
            placeholder="댓글을 입력하세요"
            className="mt-2 min-h-24 w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-base shadow-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
          />
        </div>
        <Button
          type="submit"
          className="h-11 shrink-0 sm:mb-5 sm:w-28"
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
            hasError || state.status === "error"
              ? "text-sm text-destructive"
              : "text-sm text-primary"
          }
          role={hasError || state.status === "error" ? "alert" : undefined}
          aria-live="polite"
        >
          {hasError
            ? "입력 내용을 확인해 주세요."
            : state.status === "idle"
              ? ""
              : state.message}
        </p>
        <p id="comment-limit" className="shrink-0 text-xs text-muted-foreground">
          최대 {COMMENT_MAX_LENGTH}자
        </p>
      </div>
    </form>
  );
}
