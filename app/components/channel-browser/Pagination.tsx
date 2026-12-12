import { ChevronLeft, ChevronRight } from "lucide-react";

import { ICON_STROKE_WIDTH } from "@/app/utils/category-icons";
import { formatCount } from "@/app/utils/text";

interface PaginationProps {
  currentPage: number;
  pageCount: number;
  onPageChange: (pageIndex: number) => void;
}

const ARROW_BUTTON_CLASS =
  "grid size-7 cursor-pointer place-items-center rounded-full bg-surface-raised text-foreground ring-1 ring-border transition-all duration-150 hover:bg-primary hover:ring-primary active:scale-95 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-surface-raised disabled:hover:ring-border";

export const Pagination = ({ currentPage, pageCount, onPageChange }: PaginationProps) => {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label="Páginas de canales" className="relative z-10 shrink-0 border-t border-border bg-surface px-2 pt-3">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
          aria-label="Página anterior"
          className={ARROW_BUTTON_CLASS}
        >
          <ChevronLeft aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
        </button>

        <p aria-live="polite" className="text-xs text-muted">
          Página <span className="font-mono font-semibold text-foreground tabular-nums">{currentPage + 1}</span>{" "}
          de <span className="font-mono tabular-nums">{formatCount(pageCount)}</span>
        </p>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === pageCount - 1}
          aria-label="Página siguiente"
          className={ARROW_BUTTON_CLASS}
        >
          <ChevronRight aria-hidden strokeWidth={ICON_STROKE_WIDTH} className="size-3.5" />
        </button>
      </div>
    </nav>
  );
};
