import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { hasLocale, getDictionary } from "@/lib/i18n/dictionaries";
import { createAuthServerClient } from "@/lib/supabase/server-auth";
import AdminNavLinks from "@/components/admin/AdminNavLinks";
import UserMenu from "@/components/auth/UserMenu";

interface AdminLayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

export default async function AdminLayout({
  children,
  params,
}: AdminLayoutProps) {
  const { lang } = await params;

  if (!hasLocale(lang)) notFound();

  const supabase = await createAuthServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/${lang}/login`);

  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleRow?.role !== "admin") redirect(`/${lang}`);

  const avatarUrl = user.user_metadata?.avatar_url as string | undefined;
  const fullName = user.user_metadata?.full_name as string | undefined;
  const dict = await getDictionary(lang);

  return (
    <div className="bg-surface text-on-surface font-sans min-h-screen flex flex-col antialiased">
      {/* ── Top navigation ────────────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-surface-container-lowest border-b border-outline-variant px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-16">

          {/* Logo */}
          <div className="flex items-center gap-12">
            <Link href={`/${lang}`} className="shrink-0 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-lg">apartment</span>
              </div>
              <span className="font-bold text-lg text-on-surface tracking-tight">LuxeEstate</span>
            </Link>

            {/* Nav links — client component reads ?tab from URL for active state */}
            <Suspense fallback={null}>
              <AdminNavLinks lang={lang} />
            </Suspense>
          </div>

          {/* Right-side actions — mirrors main NavBar.tsx */}
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-variant transition-colors">
              <span className="material-symbols-outlined text-xl">search</span>
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-variant transition-colors relative">
              <span className="material-symbols-outlined text-xl">notifications</span>
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error border-2 border-surface-container-lowest" />
            </button>

            <div className="w-px h-8 bg-outline/20 mx-1" />

            <UserMenu
              signOutLabel={dict.nav.signOut}
              avatarUrl={avatarUrl}
              fullName={fullName}
              email={user.email}
            />
          </div>
        </div>
      </nav>

      {children}
    </div>
  );
}
