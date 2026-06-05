"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createAuthServerClient } from "@/lib/supabase/server-auth";

export type UserRole = "admin" | "agent" | "user";

export interface UserWithRole {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  last_sign_in_at: string | null;
}

// ─── Guards ────────────────────────────────────────────────────────────────────

async function requireAdmin(): Promise<string> {
  const supabase = await createAuthServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleRow?.role !== "admin") throw new Error("Forbidden");

  return user.id;
}

// ─── Actions ───────────────────────────────────────────────────────────────────

export async function getAllUsersWithRoles(): Promise<UserWithRole[]> {
  await requireAdmin();

  const admin = createAdminClient();

  const [{ data: authData }, { data: rolesData }] = await Promise.all([
    admin.auth.admin.listUsers({ perPage: 1000 }),
    admin.from("user_roles").select("user_id, role"),
  ]);

  const roleMap = new Map<string, UserRole>(
    (rolesData ?? []).map((r) => [r.user_id, r.role as UserRole])
  );

  return (authData?.users ?? []).map((u) => ({
    id: u.id,
    email: u.email ?? "",
    full_name: (u.user_metadata?.full_name as string) ?? null,
    avatar_url: (u.user_metadata?.avatar_url as string) ?? null,
    role: roleMap.get(u.id) ?? "user",
    created_at: u.created_at,
    last_sign_in_at: u.last_sign_in_at ?? null,
  }));
}

export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<{ success: boolean }> {
  if (!["admin", "agent", "user"].includes(role)) {
    throw new Error("Invalid role");
  }

  await requireAdmin();

  const admin = createAdminClient();
  const { error } = await admin
    .from("user_roles")
    .upsert({ user_id: userId, role, updated_at: new Date().toISOString() }, { onConflict: "user_id" });

  if (error) throw new Error(error.message);

  return { success: true };
}
