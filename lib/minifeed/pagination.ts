const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;
const MAX_CURSOR_LENGTH = 512;

export const FEED_PAGE_SIZE = 10;
export const FEED_FETCH_SIZE = FEED_PAGE_SIZE + 1;

export type FeedCursor = {
  createdAt: string;
  id: string;
};

export class InvalidFeedCursorError extends Error {
  constructor() {
    super("Invalid feed cursor");
    this.name = "InvalidFeedCursorError";
  }
}

function isValidTimestamp(value: string) {
  return Number.isFinite(Date.parse(value));
}

function assertCursor(value: unknown): asserts value is FeedCursor {
  if (
    typeof value !== "object" ||
    value === null ||
    !("createdAt" in value) ||
    !("id" in value) ||
    typeof value.createdAt !== "string" ||
    typeof value.id !== "string" ||
    !isValidTimestamp(value.createdAt) ||
    !UUID_PATTERN.test(value.id)
  ) {
    throw new InvalidFeedCursorError();
  }
}

export function encodeFeedCursor(cursor: FeedCursor) {
  assertCursor(cursor);
  return Buffer.from(JSON.stringify(cursor), "utf8").toString("base64url");
}

export function decodeFeedCursor(value: string): FeedCursor {
  if (
    value.length === 0 ||
    value.length > MAX_CURSOR_LENGTH ||
    !BASE64URL_PATTERN.test(value)
  ) {
    throw new InvalidFeedCursorError();
  }

  try {
    const parsed: unknown = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    );
    assertCursor(parsed);

    return {
      createdAt: new Date(parsed.createdAt).toISOString(),
      id: parsed.id.toLowerCase(),
    };
  } catch (error) {
    if (error instanceof InvalidFeedCursorError) {
      throw error;
    }
    throw new InvalidFeedCursorError();
  }
}
