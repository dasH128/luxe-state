import { notFound } from "next/navigation";
import { hasLocale } from "@/lib/i18n/dictionaries";
import { fetchAllProperties } from "@/lib/properties";
import { getAllUsersWithRoles } from "@/app/actions/admin";
import UsersTable from "@/components/admin/UsersTable";
import PropertiesTable from "@/components/admin/PropertiesTable";

interface AdminPageProps {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ tab?: string; filter?: string; page?: string }>;
}

export default async function AdminPage({
  params,
  searchParams,
}: AdminPageProps) {
  const { lang } = await params;
  const { tab = "properties", filter = "all", page = "1" } = await searchParams;

  if (!hasLocale(lang)) notFound();

  const [properties, users] = await Promise.all([
    fetchAllProperties(),
    getAllUsersWithRoles(),
  ]);

  const currentPage = Math.max(1, parseInt(page, 10) || 1);

  return (
    <>
      {tab === "properties" ? (
        /* ─────────────────────────── DASHBOARD HEADER ───────────────────── */
        <header className="w-full pt-8 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-on-surface">
                My Properties
              </h1>
              <p className="text-on-surface-variant mt-1 text-sm">
                Manage your portfolio and track performance.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button className="bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm inline-flex items-center gap-2">
                <span className="material-icons text-base">filter_list</span>
                Filter
              </button>
              <button className="bg-primary hover:opacity-90 text-on-primary px-5 py-2.5 rounded-lg text-sm font-medium shadow-md transition-all inline-flex items-center gap-2">
                <span className="material-icons text-base">add</span>
                Add New Property
              </button>
            </div>
          </div>
        </header>
      ) : (
        /* ─────────────────────────── USERS HEADER ───────────────────────── */
        <header className="w-full pt-8 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-on-surface">
                User Directory
              </h1>
              <p className="text-on-surface-variant mt-1 text-sm">
                Manage user access and roles for your properties.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="relative group w-full md:w-80">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-icons text-outline group-focus-within:text-primary text-xl">
                    search
                  </span>
                </div>
                <input
                  className="block w-full pl-10 pr-3 py-2.5 border-none rounded-xl bg-surface-container-high text-on-surface placeholder-on-surface-variant/50 focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all text-sm"
                  placeholder="Search by name, email..."
                  type="text"
                />
              </div>
              <button className="inline-flex items-center justify-center px-6 py-2.5 bg-primary text-sm font-medium rounded-full text-on-primary hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all whitespace-nowrap">
                <span className="material-icons text-lg mr-2">add</span>
                Add User
              </button>
            </div>
          </div>

          {/* Filter tabs — equal to the mockup: All Users | Agents | Admins */}
          <div className="mt-8 flex gap-6 border-b border-outline-variant overflow-x-auto">
            {(["all", "admin", "agent", "user"] as const).map((f) => (
              <a
                key={f}
                href={`/${lang}/admin?tab=users&filter=${f}`}
                className={`pb-3 text-sm transition-colors whitespace-nowrap ${
                  filter === f
                    ? "font-semibold text-primary border-b-2 border-primary"
                    : "font-medium text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {f === "all"
                  ? "All Users"
                  : f === "admin"
                  ? "Admins"
                  : f === "agent"
                  ? "Agents"
                  : "Users"}
              </a>
            ))}
          </div>
        </header>
      )}

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12">
        {tab === "properties" ? (
          <PropertiesTable properties={properties} currentPage={currentPage} lang={lang} />
        ) : (
          <UsersTable
            users={users}
            filter={filter as "all" | "admin" | "agent" | "user"}
            currentPage={currentPage}
            lang={lang}
          />
        )}
      </main>
    </>
  );
}
