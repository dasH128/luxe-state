"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateUserRole, type UserWithRole, type UserRole } from "@/app/actions/admin";

const PAGE_SIZE = 10;

interface UsersTableProps {
  users: UserWithRole[];
  filter: "all" | "admin" | "agent" | "user";
  currentPage: number;
  lang: string;
}

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "Administrator",
  agent: "Agent",
  user: "User",
};

const ROLE_ICONS: Record<UserRole, string> = {
  admin: "shield",
  agent: "support_agent",
  user: "person",
};

const ROLE_PILL: Record<UserRole, string> = {
  admin: "bg-on-surface text-surface",
  agent: "bg-surface-container-highest text-on-surface-variant",
  user: "bg-surface-container text-on-surface-variant",
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(new Date(iso));
}

function getStatusIndicator(lastSignIn: string | null): { color: string; label: string } {
  if (!lastSignIn) return { color: "bg-outline", label: "Never" };
  const diffDays = (Date.now() - new Date(lastSignIn).getTime()) / 86400000;
  if (diffDays < 7) return { color: "bg-green-500", label: "Active" };
  if (diffDays < 30) return { color: "bg-yellow-500", label: "Away" };
  return { color: "bg-outline", label: "Inactive" };
}

export default function UsersTable({
  users,
  filter,
  currentPage,
  lang,
}: UsersTableProps) {
  const router = useRouter();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);

  const filtered =
    filter === "all" ? users : users.filter((u) => u.role === filter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function handleRoleChange(userId: string, role: UserRole) {
    setOpenDropdown(null);
    setPendingUserId(userId);
    startTransition(async () => {
      await updateUserRole(userId, role);
      router.refresh();
      setPendingUserId(null);
    });
  }

  return (
    <>
      {/* ── Column headers (desktop) ──────────────────────────────────── */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-on-surface-variant mb-2">
        <div className="col-span-4">User Details</div>
        <div className="col-span-3">Role &amp; Status</div>
        <div className="col-span-3">Performance</div>
        <div className="col-span-2 text-right">Actions</div>
      </div>

      {/* ── User cards ────────────────────────────────────────────────── */}
      <div className="space-y-4">
        {paged.map((user) => {
          const status = getStatusIndicator(user.last_sign_in_at);
          const isOpen = openDropdown === user.id;
          const isPending = pendingUserId === user.id && pending;

          return (
            <div
              key={user.id}
              className="user-card group relative bg-surface-container-low rounded-xl p-5 border border-transparent hover:bg-secondary-container flex flex-col md:grid md:grid-cols-12 gap-4 items-center transition-colors"
              style={{ transition: "transform 0.2s ease-in-out, background-color 0.2s ease-in-out" }}
            >
              {/* Col 1 — User details */}
              <div className="col-span-12 md:col-span-4 flex items-center w-full">
                <div className="relative flex-shrink-0">
                  {user.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={user.full_name ?? user.email}
                      className="h-12 w-12 rounded-full object-cover border-2 border-surface-container-lowest"
                      src={user.avatar_url}
                    />
                  ) : (
                    <div className="h-12 w-12 rounded-full bg-surface-container flex items-center justify-center border-2 border-surface-container-lowest">
                      <span className="material-symbols-outlined text-on-surface-variant text-xl">person</span>
                    </div>
                  )}
                  <span
                    className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ${status.color} ring-2 ring-surface-container-lowest`}
                  />
                </div>
                <div className="ml-4 overflow-hidden">
                  <div className="text-sm font-bold text-on-surface truncate">
                    {user.full_name ?? user.email}
                  </div>
                  <div className="text-xs text-on-surface-variant truncate">{user.email}</div>
                  <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-surface-container rounded text-on-surface-variant">
                    {user.id.slice(0, 8).toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Col 2 — Role & status */}
              <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${ROLE_PILL[user.role]}`}
                >
                  {ROLE_LABELS[user.role]}
                </span>
                <div className="flex items-center text-xs text-on-surface-variant">
                  <span className="material-icons text-[14px] mr-1 text-primary">
                    {status.label === "Active" ? "check_circle" : status.label === "Away" ? "schedule" : "remove_circle_outline"}
                  </span>
                  {status.label}
                </div>
              </div>

              {/* Col 3 — Activity */}
              <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-on-surface-variant">Joined</div>
                  <div className="text-sm font-semibold text-on-surface">{formatDate(user.created_at)}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-on-surface-variant">Last Login</div>
                  <div className="text-sm font-semibold text-on-surface">{formatDate(user.last_sign_in_at)}</div>
                </div>
              </div>

              {/* Col 4 — Actions */}
              <div className="col-span-12 md:col-span-2 w-full flex justify-end relative">
                <button
                  disabled={isPending}
                  onClick={() => setOpenDropdown(isOpen ? null : user.id)}
                  className={`inline-flex items-center px-4 py-2 text-xs font-medium rounded-full transition-colors w-full md:w-auto justify-center ${
                    isPending
                      ? "bg-surface-container text-on-surface-variant cursor-wait"
                      : "bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container"
                  }`}
                >
                  {isPending ? "Saving..." : "Change Role"}
                  <span className="material-icons text-[16px] ml-2">
                    {isOpen ? "expand_less" : "expand_more"}
                  </span>
                </button>

                {/* Role dropdown */}
                {isOpen && (
                  <div className="absolute top-full right-0 mt-2 w-48 rounded-2xl bg-surface-container-high border border-outline-variant overflow-hidden z-50 origin-top-right shadow-lg">
                    <div className="py-1" role="menu">
                      {(["admin", "agent", "user"] as UserRole[]).map((role) => (
                        <button
                          key={role}
                          onClick={() => handleRoleChange(user.id, role)}
                          className={`group flex items-center w-full px-4 py-3 text-xs transition-colors ${
                            user.role === role
                              ? "bg-primary-container text-on-primary-container font-medium"
                              : "text-on-surface-variant hover:bg-primary-container hover:text-on-primary-container"
                          }`}
                          role="menuitem"
                        >
                          <span className="material-icons text-sm mr-3">{ROLE_ICONS[role]}</span>
                          {ROLE_LABELS[role]}
                        </button>
                      ))}
                      <div className="border-t border-outline-variant my-1" />
                      <button
                        className="group flex items-center w-full px-4 py-3 text-xs text-error hover:bg-error-container hover:text-on-error-container transition-colors"
                        role="menuitem"
                      >
                        <span className="material-icons text-sm mr-3">block</span>
                        Suspend User
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {paged.length === 0 && (
          <div className="text-center py-16 text-on-surface-variant text-sm">
            No users found.
          </div>
        )}
      </div>

      {/* ── Footer / pagination ────────────────────────────────────────── */}
      <footer className="mt-8 border-t border-outline-variant pt-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-on-surface-variant">
            Showing{" "}
            <span className="font-medium text-on-surface">
              {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium text-on-surface">
              {Math.min(safePage * PAGE_SIZE, filtered.length)}
            </span>{" "}
            of{" "}
            <span className="font-medium text-on-surface">{filtered.length}</span> users
          </p>

          {totalPages > 1 && (
            <nav className="relative z-0 inline-flex items-center gap-1">
              <a
                href={`/${lang}/admin?tab=users&filter=${filter}&page=${safePage - 1}`}
                className={`p-2 rounded-full text-on-surface-variant transition-colors ${
                  safePage === 1 ? "pointer-events-none opacity-30" : "hover:bg-surface-container"
                }`}
              >
                <span className="material-icons">chevron_left</span>
              </a>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <a
                  key={p}
                  href={`/${lang}/admin?tab=users&filter=${filter}&page=${p}`}
                  className={`w-10 h-10 flex items-center justify-center text-sm font-medium rounded-full transition-colors ${
                    p === safePage
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface-variant hover:bg-surface-container"
                  }`}
                >
                  {p}
                </a>
              ))}

              <a
                href={`/${lang}/admin?tab=users&filter=${filter}&page=${safePage + 1}`}
                className={`p-2 rounded-full text-on-surface-variant transition-colors ${
                  safePage === totalPages ? "pointer-events-none opacity-30" : "hover:bg-surface-container"
                }`}
              >
                <span className="material-icons">chevron_right</span>
              </a>
            </nav>
          )}
        </div>
      </footer>
    </>
  );
}
