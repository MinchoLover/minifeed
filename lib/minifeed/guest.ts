import "server-only";

import { cookies, headers } from "next/headers";

import { isUuid, validateAuthorUsername } from "@/lib/minifeed/validation";

export const GUEST_COOKIE_NAME = "minifeed_guest_id";
export const GUEST_USERNAME_COOKIE_NAME = "minifeed_guest_username";
const GUEST_REQUEST_HEADER = "x-minifeed-guest-id";
const GUEST_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const guestCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: GUEST_COOKIE_MAX_AGE,
};

export function createGuestId() {
  return crypto.randomUUID();
}

export function isGuestId(value: unknown): value is string {
  return isUuid(value);
}

export async function getGuestIdForRead() {
  const cookieStore = await cookies();
  const cookieGuestId = cookieStore.get(GUEST_COOKIE_NAME)?.value;

  if (isGuestId(cookieGuestId)) {
    return cookieGuestId;
  }

  // The Proxy adds this internal request header on the first visit while it
  // also persists the same value in the response cookie.
  const forwardedGuestId = (await headers()).get(GUEST_REQUEST_HEADER);

  if (isGuestId(forwardedGuestId)) {
    return forwardedGuestId;
  }

  return createGuestId();
}

export async function getOrCreateGuestId() {
  const cookieStore = await cookies();
  const existingGuestId = cookieStore.get(GUEST_COOKIE_NAME)?.value;

  if (isGuestId(existingGuestId)) {
    return existingGuestId;
  }

  const guestId = createGuestId();
  cookieStore.set(GUEST_COOKIE_NAME, guestId, guestCookieOptions);
  return guestId;
}

export async function getGuestUsername() {
  const value = (await cookies()).get(GUEST_USERNAME_COOKIE_NAME)?.value;
  const validation = validateAuthorUsername(value);
  return validation.ok ? validation.authorUsername : "";
}

export async function saveGuestUsername(authorUsername: string) {
  const validation = validateAuthorUsername(authorUsername);

  if (validation.ok) {
    (await cookies()).set(
      GUEST_USERNAME_COOKIE_NAME,
      validation.authorUsername,
      guestCookieOptions,
    );
  }
}
