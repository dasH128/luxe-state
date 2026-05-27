"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { setLocaleCookie } from "@/app/actions/locale";

/** Language metadata. Add new entries here to extend the selector. */
const LANGUAGES = [
  { code: "en", label: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "pt", label: "Português", flag: "🇵🇹" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
] as const;

type LangCode = (typeof LANGUAGES)[number]["code"];

interface LanguageSelectorProps {
  /** Accessible label text (translated) — e.g. "Language" / "Idioma". */
  label: string;
}

export default function LanguageSelector({ label }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const params = useParams<{ lang?: string }>();
  const pathname = usePathname();
  const router = useRouter();

  const currentLang = (params.lang ?? "en") as LangCode;
  const current = LANGUAGES.find((l) => l.code === currentLang) ?? LANGUAGES[0];

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  // Close dropdown on Escape
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  const handleSelect = async (newLang: LangCode) => {
    setOpen(false);
    if (newLang === currentLang) return;

    // Persist preference via Server Action (sets the NEXT_LOCALE cookie).
    // Fire-and-forget is intentional: navigation already carries the locale
    // in the URL path, so we don't need to await the cookie to be set first.
    void setLocaleCookie(newLang);

    // Swap the locale segment in the current pathname:
    //   /es/propiedades/some-slug  →  /en/propiedades/some-slug
    const newPathname = "/" + newLang + pathname.slice(currentLang.length + 1);
    router.push(newPathname);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex items-center gap-1.5 px-3 py-2 rounded-full text-on-surface-variant hover:bg-surface-variant/50 text-sm font-medium transition-colors"
      >
        <span className="material-symbols-outlined text-lg leading-none">language</span>
        <span className="hidden sm:inline">{current.label}</span>
        <span
          className={`material-symbols-outlined text-sm leading-none transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute right-0 top-full mt-1 z-50 bg-surface-container-high rounded-2xl shadow-xl border border-outline/10 py-1.5 min-w-42 overflow-hidden"
        >
          {LANGUAGES.map((lang) => {
            const isActive = lang.code === currentLang;
            return (
              <button
                key={lang.code}
                role="option"
                aria-selected={isActive}
                onClick={() => handleSelect(lang.code)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-variant/50 ${
                  isActive
                    ? "text-primary font-semibold"
                    : "text-on-surface font-normal"
                }`}
              >
                <span className="text-base leading-none">{lang.flag}</span>
                <span className="flex-1 text-left">{lang.label}</span>
                {isActive && (
                  <span className="material-symbols-outlined text-sm text-primary">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
