"use server";

import { revalidatePath } from "next/cache";
import { isAuthSessionMissingError } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";
import type {
  CommentFormState,
  DeleteCommentResult,
} from "@/lib/minifeed/types";
import { isUuid, validateCommentBody } from "@/lib/minifeed/validation";

const WRITE_ERROR_MESSAGE =
  "댓글을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.";

async function getOrCreateCommentUser(
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  const { data, error } = await supabase.auth.getUser();

  if (data.user) {
    return { userId: data.user.id, error: null };
  }

  if (error && !isAuthSessionMissingError(error)) {
    console.error("MiniFeed authenticated user verification failed", {
      code: error.code,
    });
    return { userId: null, error: WRITE_ERROR_MESSAGE };
  }

  const anonymousResult = await supabase.auth.signInAnonymously();

  if (anonymousResult.error || !anonymousResult.data.user) {
    console.error("MiniFeed anonymous sign-in failed", {
      code: anonymousResult.error?.code,
    });
    return {
      userId: null,
      error: "익명 로그인을 사용할 수 없습니다. Supabase 인증 설정을 확인해 주세요.",
    };
  }

  return { userId: anonymousResult.data.user.id, error: null };
}

export async function createComment(
  previousState: CommentFormState,
  formData: FormData,
): Promise<CommentFormState> {
  const rawPostId = formData.get("postId");
  const rawBody = formData.get("body");
  const bodyForRecovery = typeof rawBody === "string" ? rawBody : "";

  if (!isUuid(rawPostId)) {
    return {
      status: "error",
      message: "게시물 정보를 확인할 수 없습니다.",
      body: bodyForRecovery,
      resetKey: previousState.resetKey,
    };
  }

  const validation = validateCommentBody(rawBody);

  if (!validation.ok) {
    return {
      status: "error",
      message: validation.message,
      body: bodyForRecovery,
      resetKey: previousState.resetKey,
    };
  }

  const supabase = await createClient();
  const authenticated = await getOrCreateCommentUser(supabase);

  if (!authenticated.userId) {
    return {
      status: "error",
      message: authenticated.error ?? WRITE_ERROR_MESSAGE,
      body: bodyForRecovery,
      resetKey: previousState.resetKey,
    };
  }

  const { error } = await supabase.from("comments").insert({
    post_id: rawPostId,
    body: validation.body,
  });

  if (error) {
    console.error("MiniFeed comment insert failed", { code: error.code });
    return {
      status: "error",
      message: WRITE_ERROR_MESSAGE,
      body: bodyForRecovery,
      resetKey: previousState.resetKey,
    };
  }

  revalidatePath("/");
  revalidatePath(`/posts/${rawPostId}`);

  return {
    status: "success",
    message: "댓글을 등록했습니다.",
    body: "",
    resetKey: previousState.resetKey + 1,
  };
}

export async function deleteComment(
  commentId: string,
): Promise<DeleteCommentResult> {
  if (!isUuid(commentId)) {
    return { ok: false, message: "댓글 정보를 확인할 수 없습니다." };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return { ok: false, message: "댓글 삭제 권한을 확인할 수 없습니다." };
  }

  const { data: deletedComment, error: deleteError } = await supabase
    .from("comments")
    .delete()
    .eq("id", commentId)
    .eq("author_id", userData.user.id)
    .select("post_id")
    .maybeSingle();

  if (deleteError) {
    console.error("MiniFeed comment delete failed", {
      code: deleteError.code,
    });
    return { ok: false, message: "댓글을 삭제하지 못했습니다." };
  }

  if (!deletedComment) {
    return {
      ok: false,
      message: "댓글이 없거나 본인 댓글이 아닙니다.",
    };
  }

  revalidatePath("/");
  revalidatePath(`/posts/${deletedComment.post_id}`);
  return { ok: true };
}
