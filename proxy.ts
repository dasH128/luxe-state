/**
 * proxy.ts  (Next.js 16 — renamed from middleware.ts)
 *
 * Responsibilities:
 *  1. Redirect bare paths (e.g. /) to the preferred locale path (/es/).
 *  2. Detect preferred locale from: cookie → Accept-Language header → default.
 *  3. Set the x-locale response header so the root layout can read it
 *     and set the correct `lang` attribute on <html>.
 *
 * To add a new language: add its code to LOCALES and create the
 * corresponding dictionary file in dictionaries/.
 */

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOCALES = ["en", "es", "pt", "it"] as const;
type Locale = (typeof LOCALES)[number];

const DEFAULT_LOCALE: Locale = "en";
const COOKIE_NAME = "NEXT_LOCALE";

/** One year in seconds. */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Resolves the best locale for a given request.
 * Priority: saved cookie > Accept-Language header > default.
 */
function getPreferredLocale(request: NextRequest): Locale {
  // 1. User's saved preference
  const cookieValue = request.cookies.get(COOKIE_NAME)?.value;
  if (cookieValue && (LOCALES as readonly string[]).includes(cookieValue)) {
    return cookieValue as Locale;
  }

  // 2. Browser language negotiation
  const acceptLang = request.headers.get("accept-language");
  if (acceptLang) {
    for (const segment of acceptLang.split(",")) {
      // Accept-Language tags can be "en-US" or "en"; take the first two chars.
      const tag = segment.split(";")[0].trim().slice(0, 2).toLowerCase();
      if ((LOCALES as readonly string[]).includes(tag)) {
        return tag as Locale;
      }
    }
  }

  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip Next.js internals and static assets
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Check whether the path already starts with a supported locale segment
  const firstSegment = pathname.split("/")[1];
  const pathnameHasLocale = (LOCALES as readonly string[]).includes(
    firstSegment
  );

  if (pathnameHasLocale) {
    // Path is already locale-prefixed — just forward the locale to the layout.
    const response = NextResponse.next();
    response.headers.set("x-locale", firstSegment);
    return response;
  }

  // No locale in path → redirect to locale-prefixed URL.
  const locale = getPreferredLocale(request);
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;

  const response = NextResponse.redirect(redirectUrl);

  // Persist the detected locale so the next request skips detection.
  response.cookies.set(COOKIE_NAME, locale, {
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    sameSite: "lax",
  });

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths EXCEPT:
     *   - _next/static  (static files)
     *   - _next/image   (image optimisation)
     *   - favicon.ico, sitemap.xml, robots.txt, manifest.json
     *   - public files with extensions (e.g. .png, .svg)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|manifest\\.json|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp|woff2?|ttf|otf|css|js)).*)",
  ],
};
