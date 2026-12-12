import Image from "next/image";
import { useState } from "react";

import { getInitials } from "@/app/utils/text";

type LogoSize = "xs" | "sm" | "md" | "lg";
type LogoStatus = "loading" | "loaded" | "failed";

interface ChannelLogoProps {
  logoUrl: string | null;
  name: string;
  size?: LogoSize;
}

const SIZE_CLASSES: Record<LogoSize, string> = {
  xs: "size-9 rounded-lg text-xs",
  sm: "size-10 rounded-lg text-xs",
  md: "size-14 rounded-xl text-sm",
  lg: "size-16 rounded-2xl text-base",
};

const SIZE_PIXELS: Record<LogoSize, number> = { xs: 36, sm: 40, md: 56, lg: 64 };

const LogoImage = ({ logoUrl, name, size = "sm" }: ChannelLogoProps) => {
  const [status, setStatus] = useState<LogoStatus>(logoUrl ? "loading" : "failed");

  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden bg-surface-raised ring-1 ring-border ${SIZE_CLASSES[size]}`}
    >
      {status === "loading" && <span className="skeleton absolute inset-0" aria-hidden />}
      {status === "failed" || !logoUrl ? (
        <span aria-hidden className="font-semibold text-muted">
          {getInitials(name)}
        </span>
      ) : (
        // unoptimized: logos de terceros sin pasar por el optimizador ni remotePatterns.
        <Image
          src={logoUrl}
          alt=""
          width={SIZE_PIXELS[size]}
          height={SIZE_PIXELS[size]}
          unoptimized
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("failed")}
          className={`size-full object-contain p-1 transition-opacity duration-200 ${
            status === "loaded" ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </span>
  );
};

/** La key reinicia el estado de carga cuando el mismo slot muestra otro logo. */
export const ChannelLogo = (props: ChannelLogoProps) => <LogoImage key={props.logoUrl ?? props.name} {...props} />;
