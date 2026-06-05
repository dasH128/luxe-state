-- Migration: create user_roles table with RLS
-- Run this in the Supabase SQL editor.
-- After running, seed the first admin manually:
--   INSERT INTO public.user_roles (user_id, role) VALUES ('<uuid>', 'admin');

CREATE TABLE public.user_roles (
  id         uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role       text        NOT NULL CHECK (role IN ('admin', 'agent', 'user')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id)
);

CREATE INDEX idx_user_roles_user_id ON public.user_roles(user_id);

-- SECURITY DEFINER function to break the circular RLS dependency.
-- Runs as the function owner (bypasses RLS) so admins can check their own role
-- without triggering infinite recursion in the policies below.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Users can always read their own role row.
CREATE POLICY "users_read_own_role"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can read all role rows.
CREATE POLICY "admins_read_all_roles"
  ON public.user_roles FOR SELECT
  USING (public.is_admin());

-- The trigger function (below) inserts with SECURITY DEFINER so it bypasses RLS.
-- The INSERT policy only restricts direct application-layer inserts (admin panel).
CREATE POLICY "admins_insert_roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "admins_update_roles"
  ON public.user_roles FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "admins_delete_roles"
  ON public.user_roles FOR DELETE
  USING (public.is_admin());

-- ─── Auto-assign default role on signup ───────────────────────────────────────
-- This trigger fires after every INSERT on auth.users (new OAuth sign-up).
-- It inserts a 'user' role row automatically so every authenticated user
-- has a role record from the moment they sign up.
-- SECURITY DEFINER lets it bypass the RLS INSERT policy (which restricts
-- app-layer inserts to admins only).
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user')
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
