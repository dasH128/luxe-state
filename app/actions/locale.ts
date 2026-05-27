"use server";

import { cookies } from "next/headers";
import { hasLocale } from "@/lib/i18n/dictionaries";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // one year

/**
 * Server Action — persists the user's locale preference in the NEXT_LOCALE
 * cookie. Called from LanguageSelector when the user picks a new language.
 *
 * httpOnly is intentionally false so the client-side proxy.ts can also read
 * the cookie during locale detection.
 */
export async function setLocaleCookie(locale: string): Promise<void> {
  if (!hasLocale(locale)) return;

  const cookieStore = await cookies();
  cookieStore.set("NEXT_LOCALE", locale, {
    path: "/",
    maxAge: COOKIE_MAX_AGE,
    sameSite: "lax",
    httpOnly: false,
  });
}
