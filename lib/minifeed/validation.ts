export const COMMENT_MAX_LENGTH = 200;
export const AUTHOR_USERNAME_PATTERN = /^[a-z0-9][a-z0-9_-]{2,39}$/;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type CommentValidationResult =
  | { ok: true; body: string }
  | { ok: false; message: string };

export type AuthorUsernameValidationResult =
  | { ok: true; authorUsername: string }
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

export function validateAuthorUsername(
  value: unknown,
): AuthorUsernameValidationResult {
  if (typeof value !== "string") {
    return { ok: false, message: "사용자 이름을 입력해 주세요." };
  }

  const authorUsername = value.trim();

  if (!AUTHOR_USERNAME_PATTERN.test(authorUsername)) {
    return {
      ok: false,
      message:
        "사용자 이름은 영문 소문자, 숫자, _, -로 시작해 3~40자로 입력해 주세요.",
    };
  }

  return { ok: true, authorUsername };
}
