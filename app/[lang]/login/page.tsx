export const dynamic = "force-dynamic";

import { redirect, notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/lib/i18n/dictionaries";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { createAuthServerClient } from "@/lib/supabase/server-auth";
import LoginButtons from "@/components/auth/LoginButtons";

interface LoginPageProps {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ error?: string; error_description?: string }>;
}

function AuthErrorAlert({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-800 rounded-xl px-4 py-3 text-sm">
      <span className="material-symbols-outlined text-red-500 text-base mt-0.5 shrink-0">error</span>
      <p>{message}</p>
    </div>
  );
}

function getErrorMessage(error: string, description: string | undefined, t: Dictionary["login"]) {
  const map: Record<string, string> = {
    server_error: t.errorServerError,
    access_denied: t.errorAccessDenied,
    auth_failed: t.errorAuthFailed,
  };
  return map[error] ?? description ?? t.errorUnexpected;
}

export default async function LoginPage({ params, searchParams }: LoginPageProps) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const [dict, supabase] = await Promise.all([
    getDictionary(lang),
    createAuthServerClient(),
  ]);

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    redirect(`/${lang}`);
  }

  const { error, error_description } = await searchParams;
  const t = dict.login;

  return (
    <div className="bg-surface text-on-surface min-h-screen flex items-center justify-center p-6">
      <main className="w-full max-w-sm flex flex-col items-center">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary text-on-primary rounded-xl mb-6">
            <span className="material-symbols-outlined text-3xl">real_estate_agent</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-on-surface mb-2">
            {t.title}
          </h1>
          <p className="text-on-surface-variant text-sm">
            {t.subtitle}
          </p>
        </div>

        {/* Login card */}
        <div className="w-full bg-surface-container-low rounded-2xl p-8 space-y-4">
          {error && (
            <AuthErrorAlert message={getErrorMessage(error, error_description, t)} />
          )}
          <LoginButtons t={t} />
          <p className="pt-4 text-center text-sm text-on-surface-variant">
            {t.noAccount}{" "}
            <a className="font-semibold text-primary hover:underline" href="#">
              {t.signUp}
            </a>
          </p>
        </div>

        {/* Footer */}
        <footer className="mt-8">
          <nav className="flex justify-center gap-6 text-xs text-on-surface-variant">
            <a className="hover:text-on-surface transition-colors" href="#">
              {t.privacyPolicy}
            </a>
            <a className="hover:text-on-surface transition-colors" href="#">
              {t.termsOfService}
            </a>
            <a className="hover:text-on-surface transition-colors" href="#">
              {t.helpCenter}
            </a>
          </nav>
        </footer>
      </main>
    </div>
  );
}
