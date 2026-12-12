import { useId } from "react";

interface BrandLogoProps {
  className?: string;
}

/** Isotipo de Ondo: "play" con ondas de señal. Mismo diseño que app/icon.svg (favicon). */
export const BrandLogo = ({ className = "" }: BrandLogoProps) => {
  const gradientId = useId();

  return (
    <svg viewBox="0 0 64 64" aria-hidden className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" />
          <stop offset="1" stopColor="var(--secondary)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />
      <path d="M20 21.5v21a2 2 0 0 0 3 1.7l16.5-10.5a2 2 0 0 0 0-3.4L23 19.8a2 2 0 0 0-3 1.7z" fill="white" />
      <path d="M44 24.5a10.5 10.5 0 0 1 0 15" fill="none" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M49.5 19a18 18 0 0 1 0 26"
        fill="none"
        stroke="white"
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
};
