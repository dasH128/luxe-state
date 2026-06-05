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

import { createServerClient } from "@supabase/ssr";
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

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip Next.js internals, static assets, and auth routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/auth") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Refresh Supabase auth session so tokens stay fresh across requests.
  // The setAll callback mutates `authResponse` so auth cookies are preserved
  // regardless of the locale routing branch we take below.
  let authResponse = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          authResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            authResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Auth guard for /[lang]/admin/** — redirect to login if unauthenticated.
  // Role check (must be admin) is enforced inside app/[lang]/admin/layout.tsx.
  const segments = pathname.split("/");
  if (segments[2] === "admin" && !user) {
    const locale = (LOCALES as readonly string[]).includes(segments[1])
      ? segments[1]
      : DEFAULT_LOCALE;
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = `/${locale}/login`;
    const loginRedirect = NextResponse.redirect(loginUrl);
    authResponse.cookies.getAll().forEach(({ name, value }) => {
      loginRedirect.cookies.set(name, value);
    });
    return loginRedirect;
  }

  // Check whether the path already starts with a supported locale segment
  const firstSegment = pathname.split("/")[1];
  const pathnameHasLocale = (LOCALES as readonly string[]).includes(
    firstSegment
  );

  if (pathnameHasLocale) {
    // Path is already locale-prefixed — forward locale header on the auth response.
    authResponse.headers.set("x-locale", firstSegment);
    return authResponse;
  }

  // No locale in path → redirect to locale-prefixed URL.
  const locale = getPreferredLocale(request);
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;

  const redirectResponse = NextResponse.redirect(redirectUrl);

  // Copy any refreshed auth cookies onto the redirect response.
  authResponse.cookies.getAll().forEach(({ name, value }) => {
    redirectResponse.cookies.set(name, value);
  });

  // Persist the detected locale so the next request skips detection.
  redirectResponse.cookies.set(COOKIE_NAME, locale, {
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    sameSite: "lax",
  });

  return redirectResponse;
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
