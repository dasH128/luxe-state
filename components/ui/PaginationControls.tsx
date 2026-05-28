"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { PaginationMeta } from "@/lib/properties";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const FILTER_KEYS = ["location", "minPrice", "maxPrice", "type", "beds", "baths"] as const;

interface PaginationControlsProps {
  pagination: PaginationMeta;
  t: Dictionary["pagination"];
}

export default function PaginationControls({ pagination, t }: PaginationControlsProps) {
  const { lang } = useParams<{ lang?: string }>();
  const searchParams = useSearchParams();
  const locale = lang ?? "en";

  const { page, totalPages, hasPrevPage, hasNextPage } = pagination;

  if (totalPages <= 1) return null;

  // Build visible page numbers: show up to 5 pages around the current one
  const pageNumbers: number[] = [];
  const delta = 2;
  const start = Math.max(1, page - delta);
  const end = Math.min(totalPages, page + delta);
  for (let i = start; i <= end; i++) pageNumbers.push(i);

  /** Build a locale-aware paginated URL, preserving only known filter params. */
  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    FILTER_KEYS.forEach((key) => {
      const val = searchParams.get(key);
      if (val) params.set(key, val);
    });
    params.set("page", String(p));
    return `/${locale}?${params.toString()}`;
  };

  const btnBase =
    "flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200";
  const btnActive =
    "bg-surface-container-high border border-outline/10 text-on-surface hover:bg-primary hover:text-on-primary";
  const btnDisabled =
    "bg-surface-container-low border border-outline/10 text-on-surface-variant opacity-40 cursor-not-allowed";

  return (
    <nav
      className="mt-16 flex items-center justify-center gap-2"
      aria-label={t.ariaLabel}
    >
      {/* Previous */}
      {hasPrevPage ? (
        <Link
          href={pageHref(page - 1)}
          className={`${btnBase} ${btnActive}`}
          aria-label={t.prevAriaLabel}
        >
          <span className="material-symbols-outlined text-base leading-none">arrow_back</span>
          {t.prev}
        </Link>
      ) : (
        <span className={`${btnBase} ${btnDisabled}`} aria-disabled="true">
          <span className="material-symbols-outlined text-base leading-none">arrow_back</span>
          {t.prev}
        </span>
      )}

      {/* First page + ellipsis */}
      {start > 1 && (
        <>
          <Link
            href={pageHref(1)}
            className="w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium bg-surface-container-high border border-outline/10 text-on-surface hover:bg-primary hover:text-on-primary transition-all duration-200"
          >
            1
          </Link>
          {start > 2 && (
            <span className="text-on-surface-variant text-sm px-1">…</span>
          )}
        </>
      )}

      {/* Page numbers */}
      {pageNumbers.map((p) => (
        <Link
          key={p}
          href={pageHref(p)}
          aria-current={p === page ? "page" : undefined}
          className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-semibold transition-all duration-200 ${
            p === page
              ? "bg-primary text-on-primary shadow-lg shadow-primary/20"
              : "bg-surface-container-high border border-outline/10 text-on-surface hover:bg-primary hover:text-on-primary"
          }`}
        >
          {p}
        </Link>
      ))}

      {/* Ellipsis + last page */}
      {end < totalPages && (
        <>
          {end < totalPages - 1 && (
            <span className="text-on-surface-variant text-sm px-1">…</span>
          )}
          <Link
            href={pageHref(totalPages)}
            className="w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium bg-surface-container-high border border-outline/10 text-on-surface hover:bg-primary hover:text-on-primary transition-all duration-200"
          >
            {totalPages}
          </Link>
        </>
      )}

      {/* Next */}
      {hasNextPage ? (
        <Link
          href={pageHref(page + 1)}
          className={`${btnBase} ${btnActive}`}
          aria-label={t.nextAriaLabel}
        >
          {t.next}
          <span className="material-symbols-outlined text-base leading-none">arrow_forward</span>
        </Link>
      ) : (
        <span className={`${btnBase} ${btnDisabled}`} aria-disabled="true">
          {t.next}
          <span className="material-symbols-outlined text-base leading-none">arrow_forward</span>
        </span>
      )}
    </nav>
  );
}
