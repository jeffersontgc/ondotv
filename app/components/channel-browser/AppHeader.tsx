import Link from "next/link";

import { AppNav } from "@/app/components/channel-browser/AppNav";
import { BrandLogo } from "@/app/components/channel-browser/BrandLogo";
import { APP_NAME, APP_TAGLINE } from "@/app/utils/constants";
import { formatCount } from "@/app/utils/text";

interface AppHeaderProps {
  totalChannels?: number;
  countryCount?: number;
}

export const AppHeader = ({ totalChannels, countryCount }: AppHeaderProps) => (
  <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-border bg-surface px-4">
    <div className="flex items-center gap-5">
      <Link href="/" className="flex items-center gap-2.5 rounded-lg">
        <BrandLogo className="size-9" />
        <span className="flex flex-col leading-none">
          <span className="text-xl font-bold tracking-tight">{APP_NAME}</span>
          <span className="mt-0.5 text-xs font-medium uppercase tracking-widest text-primary-text">
            {APP_TAGLINE}
          </span>
        </span>
      </Link>
      <AppNav />
    </div>

    {typeof totalChannels === "number" && typeof countryCount === "number" && (
      <p className="hidden text-xs text-muted sm:block sm:text-sm">
        <span className="font-mono font-semibold text-foreground">{formatCount(totalChannels)}</span> canales ·{" "}
        <span className="font-mono font-semibold text-foreground">{countryCount}</span> países
      </p>
    )}
  </header>
);
