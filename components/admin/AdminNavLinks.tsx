"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface AdminNavLinksProps {
  lang: string;
}

export default function AdminNavLinks({ lang }: AdminNavLinksProps) {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "properties";

  const isProperties = tab === "properties";
  const isUsers = tab === "users";

  const activeClass = "text-primary border-b-2 border-primary px-1 py-2 text-sm font-medium";
  const inactiveClass = "text-on-surface-variant hover:text-primary px-1 py-2 text-sm font-medium transition-colors";

  return (
    <div className="hidden md:flex space-x-8">
      <Link
        href={`/${lang}/admin?tab=properties`}
        className={isProperties ? activeClass : inactiveClass}
      >
        Dashboard
      </Link>
      <Link
        href={`/${lang}/admin?tab=properties`}
        className={inactiveClass}
      >
        Listings
      </Link>
      <Link
        href={`/${lang}/admin?tab=users`}
        className={isUsers ? activeClass : inactiveClass}
      >
        Users
      </Link>
    </div>
  );
}
