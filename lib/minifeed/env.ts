import "server-only";

export function hasMiniFeedApiUrl() {
  return Boolean(process.env.MINIFEED_API_URL?.trim());
}
