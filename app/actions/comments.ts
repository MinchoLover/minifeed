"use server";

import { revalidatePath } from "next/cache";

import {
  createPostComment,
  deletePostComment,
  MiniFeedApiError,
} from "@/lib/minifeed/data";
import {
  getOrCreateGuestId,
  saveGuestUsername,
} from "@/lib/minifeed/guest";
import type {
  CommentFormState,
  DeleteCommentResult,
} from "@/lib/minifeed/types";
import {
  isUuid,
  validateAuthorUsername,
  validateCommentBody,
} from "@/lib/minifeed/validation";

const WRITE_ERROR_MESSAGE =
  "댓글을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.";

function errorState(
  previousState: CommentFormState,
  body: string,
  authorUsername: string,
  message: string,
  fieldErrors: CommentFormState["fieldErrors"] = {},
): CommentFormState {
  return {
    status: "error",
    message,
    body,
    authorUsername,
    fieldErrors,
    resetKey: previousState.resetKey,
  };
}

export async function createComment(
  postId: string,
  previousState: CommentFormState,
  formData: FormData,
): Promise<CommentFormState> {
  const rawBody = formData.get("body");
  const rawAuthorUsername = formData.get("authorUsername");
  const bodyForRecovery = typeof rawBody === "string" ? rawBody : "";
  const authorUsernameForRecovery =
    typeof rawAuthorUsername === "string" ? rawAuthorUsername : "";

  if (!isUuid(postId)) {
    return errorState(
      previousState,
      bodyForRecovery,
      authorUsernameForRecovery,
      "게시물 정보를 확인할 수 없습니다.",
    );
  }

  const usernameValidation = validateAuthorUsername(rawAuthorUsername);
  const bodyValidation = validateCommentBody(rawBody);

  if (!usernameValidation.ok || !bodyValidation.ok) {
    return errorState(
      previousState,
      bodyForRecovery,
      authorUsernameForRecovery,
      "입력 내용을 확인해 주세요.",
      {
        ...(!usernameValidation.ok
          ? { authorUsername: usernameValidation.message }
          : {}),
        ...(!bodyValidation.ok ? { body: bodyValidation.message } : {}),
      },
    );
  }

  try {
    const guestId = await getOrCreateGuestId();
    await createPostComment(postId, guestId, {
      authorUsername: usernameValidation.authorUsername,
      body: bodyValidation.body,
    });
    await saveGuestUsername(usernameValidation.authorUsername);
  } catch (error) {
    if (error instanceof MiniFeedApiError && error.status === 400) {
      return errorState(
        previousState,
        bodyForRecovery,
        authorUsernameForRecovery,
        "입력 내용을 확인해 주세요.",
        {
          ...(error.fieldErrors.authorUsername
            ? { authorUsername: "사용자 이름을 확인해 주세요." }
            : {}),
          ...(error.fieldErrors.body
            ? { body: "댓글 내용을 확인해 주세요." }
            : {}),
        },
      );
    }

    if (error instanceof MiniFeedApiError && error.status === 404) {
      return errorState(
        previousState,
        bodyForRecovery,
        authorUsernameForRecovery,
        "게시글 또는 댓글을 찾을 수 없습니다.",
      );
    }

    if (error instanceof MiniFeedApiError && error.status === 409) {
      return errorState(
        previousState,
        bodyForRecovery,
        authorUsernameForRecovery,
        "이미 사용 중인 사용자 이름입니다.",
        { authorUsername: "이미 사용 중인 사용자 이름입니다." },
      );
    }

    return errorState(
      previousState,
      bodyForRecovery,
      authorUsernameForRecovery,
      WRITE_ERROR_MESSAGE,
    );
  }

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);

  return {
    status: "success",
    message: "댓글을 등록했습니다.",
    body: "",
    authorUsername: usernameValidation.authorUsername,
    fieldErrors: {},
    resetKey: previousState.resetKey + 1,
  };
}

export async function deleteComment(
  postId: string,
  commentId: string,
): Promise<DeleteCommentResult> {
  if (!isUuid(postId) || !isUuid(commentId)) {
    return { ok: false, message: "댓글 정보를 확인할 수 없습니다." };
  }

  try {
    await deletePostComment(postId, commentId, await getOrCreateGuestId());
  } catch (error) {
    if (error instanceof MiniFeedApiError && error.status === 403) {
      return { ok: false, message: "본인이 작성한 댓글만 삭제할 수 있습니다." };
    }

    if (error instanceof MiniFeedApiError && error.status === 404) {
      return { ok: false, message: "게시글 또는 댓글을 찾을 수 없습니다." };
    }

    return {
      ok: false,
      message: "댓글을 삭제하지 못했습니다. 잠시 후 다시 시도해 주세요.",
    };
  }

  revalidatePath("/");
  revalidatePath(`/posts/${postId}`);
  return { ok: true };
}
