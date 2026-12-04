import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Global pagination bar used across all paginated tables, feeds, and lists.
 * Standard 20-per-page server-side pagination design:
 * "Showing X–Y of Z <items> · Page P of N"   [<] [>]
 */
export default function Pagination({
  page = 1,
  totalPages = 1,
  total = 0,
  limit = 20,
  itemLabel = 'items',
  onPageChange,
  disabled = false,
  className = ''
}) {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const safePage = Math.max(1, Math.min(safeTotalPages, Number(page) || 1));
  const safeLimit = Math.max(1, Number(limit) || 20);
  const safeTotal = Math.max(0, Number(total) || 0);

  if (safeTotalPages <= 1) return null;

  const start = safeTotal === 0 ? 0 : (safePage - 1) * safeLimit + 1;
  const end = Math.min(safePage * safeLimit, safeTotal);

  return (
    <div
      className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-text-muted bg-surface-elevated/30 border-t border-border/60 ${className}`}
    >
      <span>
        Showing {start}–{end} of {safeTotal} {itemLabel} · Page {safePage} of {safeTotalPages}
      </span>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => onPageChange?.(safePage - 1)}
          disabled={disabled || safePage <= 1}
          className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
          aria-label="Previous page"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onPageChange?.(safePage + 1)}
          disabled={disabled || safePage >= safeTotalPages}
          className="p-1.5 rounded-lg border border-border bg-surface hover:bg-surface-elevated disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
          aria-label="Next page"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
