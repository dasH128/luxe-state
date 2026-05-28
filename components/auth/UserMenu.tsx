"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface UserMenuProps {
  signOutLabel: string;
  avatarUrl?: string | null;
  fullName?: string | null;
  email?: string | null;
}

export default function UserMenu({ signOutLabel, avatarUrl, fullName, email }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { lang } = useParams<{ lang: string }>();
  const supabase = createClient();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push(`/${lang}/login`);
    router.refresh();
  }

  const initials = fullName
    ? fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : email?.[0]?.toUpperCase() ?? "U";

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2"
        aria-label="User menu"
      >
        <div className="w-9 h-9 rounded-full bg-surface-variant overflow-hidden ring-2 ring-transparent hover:ring-primary transition-all">
          {avatarUrl ? (
            <img
              alt={fullName ?? "Profile"}
              className="w-full h-full object-cover"
              src={avatarUrl}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary-container text-on-primary-container text-sm font-semibold">
              {initials}
            </div>
          )}
        </div>
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-52 bg-surface-container-low rounded-2xl shadow-lg border border-outline/10 py-2 z-50">
          <div className="px-4 py-2 border-b border-outline/10">
            {fullName && (
              <p className="text-sm font-semibold text-on-surface truncate">{fullName}</p>
            )}
            {email && (
              <p className="text-xs text-on-surface-variant truncate">{email}</p>
            )}
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-on-surface hover:bg-surface-variant transition-colors"
          >
            <span className="material-symbols-outlined text-base">logout</span>
            {signOutLabel}
          </button>
        </div>
      )}
    </div>
  );
}
