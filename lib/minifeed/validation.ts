export const COMMENT_MAX_LENGTH = 200;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type CommentValidationResult =
  | { ok: true; body: string }
  | { ok: false; message: string };

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export function validateCommentBody(value: unknown): CommentValidationResult {
  if (typeof value !== "string") {
    return { ok: false, message: "댓글 내용을 입력해 주세요." };
  }

  const body = value.trim();
  const length = Array.from(body).length;

  if (length === 0) {
    return { ok: false, message: "공백만 있는 댓글은 등록할 수 없습니다." };
  }

  if (length > COMMENT_MAX_LENGTH) {
    return {
      ok: false,
      message: `댓글은 ${COMMENT_MAX_LENGTH}자까지 입력할 수 있습니다.`,
    };
  }

  return { ok: true, body };
}
