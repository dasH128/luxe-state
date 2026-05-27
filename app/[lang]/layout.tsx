import { notFound } from "next/navigation";
import { hasLocale, LOCALES } from "@/lib/i18n/dictionaries";

/**
 * Pre-generate static routes for every supported locale.
 * Add a new entry here whenever a new language is added.
 */
export async function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;

  // Return 404 for unknown locales (e.g. /xyz/...)
  if (!hasLocale(lang)) notFound();

  return <>{children}</>;
}
