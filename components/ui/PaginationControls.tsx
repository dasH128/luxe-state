"use client";

import Link from "next/link";
import { PaginationMeta } from "@/lib/properties";

interface PaginationControlsProps {
  pagination: PaginationMeta;
}

export default function PaginationControls({
  pagination,
}: PaginationControlsProps) {
  const { page, totalPages, hasPrevPage, hasNextPage } = pagination;

  if (totalPages <= 1) return null;

  // Build visible page numbers: show up to 5 pages around the current one
  const pageNumbers: number[] = [];
  const delta = 2;
  const start = Math.max(1, page - delta);
  const end = Math.min(totalPages, page + delta);
  for (let i = start; i <= end; i++) {
    pageNumbers.push(i);
  }

  return (
    <nav
      className="mt-16 flex items-center justify-center gap-2"
      aria-label="Property listing pagination"
    >
      {/* Previous */}
      {hasPrevPage ? (
        <Link
          href={`/?page=${page - 1}`}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium
                     bg-surface-container-high border border-outline/10
                     text-on-surface hover:bg-primary hover:text-on-primary
                     transition-all duration-200"
          aria-label="Previous page"
        >
          <span className="material-symbols-outlined text-base leading-none">
            arrow_back
          </span>
          Prev
        </Link>
      ) : (
        <span
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium
                     bg-surface-container-low border border-outline/10
                     text-on-surface-variant opacity-40 cursor-not-allowed"
          aria-disabled="true"
        >
          <span className="material-symbols-outlined text-base leading-none">
            arrow_back
          </span>
          Prev
        </span>
      )}

      {/* First page + ellipsis */}
      {start > 1 && (
        <>
          <Link
            href="/?page=1"
            className="w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium
                       bg-surface-container-high border border-outline/10
                       text-on-surface hover:bg-primary hover:text-on-primary transition-all duration-200"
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
          href={`/?page=${p}`}
          className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-semibold
                      transition-all duration-200 ${
                        p === page
                          ? "bg-primary text-on-primary shadow-lg shadow-primary/20"
                          : "bg-surface-container-high border border-outline/10 text-on-surface hover:bg-primary hover:text-on-primary"
                      }`}
          aria-current={p === page ? "page" : undefined}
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
            href={`/?page=${totalPages}`}
            className="w-10 h-10 flex items-center justify-center rounded-full text-sm font-medium
                       bg-surface-container-high border border-outline/10
                       text-on-surface hover:bg-primary hover:text-on-primary transition-all duration-200"
          >
            {totalPages}
          </Link>
        </>
      )}

      {/* Next */}
      {hasNextPage ? (
        <Link
          href={`/?page=${page + 1}`}
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium
                     bg-surface-container-high border border-outline/10
                     text-on-surface hover:bg-primary hover:text-on-primary
                     transition-all duration-200"
          aria-label="Next page"
        >
          Next
          <span className="material-symbols-outlined text-base leading-none">
            arrow_forward
          </span>
        </Link>
      ) : (
        <span
          className="flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium
                     bg-surface-container-low border border-outline/10
                     text-on-surface-variant opacity-40 cursor-not-allowed"
          aria-disabled="true"
        >
          Next
          <span className="material-symbols-outlined text-base leading-none">
            arrow_forward
          </span>
        </span>
      )}
    </nav>
  );
}
