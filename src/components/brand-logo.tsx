"use client";

import Image from "next/image";
import { useTheme } from "@/components/theme-provider";
import { BrandMark } from "@/components/brand-mark";
import { resolveLogoUrls, type AccountBranding } from "@/lib/branding-types";
import { cn } from "@/lib/cn";

type BrandLogoProps = {
  branding?: AccountBranding | null;
  size?: number;
  className?: string;
  alt?: string;
};

export function BrandLogo({
  branding,
  size = 36,
  className,
  alt = "",
}: BrandLogoProps) {
  const { theme } = useTheme();
  const { logoLightUrl, logoDarkUrl } = resolveLogoUrls(branding);
  const src = theme === "dark" ? logoDarkUrl ?? logoLightUrl : logoLightUrl ?? logoDarkUrl;

  if (!src) {
    return <BrandMark size={size} className={className} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      className={cn("object-contain", className ?? "h-9 w-9")}
      unoptimized
    />
  );
}
