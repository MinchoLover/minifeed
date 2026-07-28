import { type NextRequest, NextResponse } from "next/server";

import {
  createGuestId,
  GUEST_COOKIE_NAME,
  guestCookieOptions,
  isGuestId,
} from "@/lib/minifeed/guest";

export function proxy(request: NextRequest) {
  const existingGuestId = request.cookies.get(GUEST_COOKIE_NAME)?.value;

  if (isGuestId(existingGuestId)) {
    return NextResponse.next();
  }

  const guestId = createGuestId();
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-minifeed-guest-id", guestId);
  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.cookies.set(GUEST_COOKIE_NAME, guestId, guestCookieOptions);
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * Feel free to modify this pattern to include more paths.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
