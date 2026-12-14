"use client";

import { useMemo } from "react";
import type { AccountBranding } from "@/lib/branding-types";

type AccountBrandThemeProps = {
  branding?: AccountBranding | null;
};

function isHexColor(value: string | null | undefined): value is string {
  return Boolean(value && /^#(?:[0-9a-fA-F]{3}){1,2}$/.test(value));
}

export function AccountBrandTheme({ branding }: AccountBrandThemeProps) {
  const css = useMemo(() => {
    if (!isHexColor(branding?.primaryColor)) {
      return null;
    }
    const primary = branding.primaryColor;
    return `:root { --brand: ${primary}; --accent: ${primary}; --brand-link: ${primary}; }`;
  }, [branding?.primaryColor]);

  if (!css) {
    return null;
  }

  return <style>{css}</style>;
}
