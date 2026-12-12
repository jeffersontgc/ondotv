interface LiveBadgeProps {
  className?: string;
}

export const LiveBadge = ({ className = "" }: LiveBadgeProps) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-md bg-danger px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-white ${className}`}
  >
    <span aria-hidden className="size-1.5 rounded-full bg-white motion-safe:animate-pulse" />
    En vivo
  </span>
);
