export type AccountBranding = {
  brandName?: string | null;
  primaryColor?: string | null;
  logoLightUrl?: string | null;
  logoDarkUrl?: string | null;
  /** @deprecated use logoDarkUrl */
  logoUrl?: string | null;
};

export type PortalCompanyProfile = {
  id: string;
  name: string;
  slug: string;
  type: "business" | "individual";
  document: string;
  email: string;
  phone: string | null;
  status: string;
  planName: string | null;
  hasWhitelabelFeature: boolean;
  branding: AccountBranding | null;
};

export function resolveLogoUrls(branding?: AccountBranding | null) {
  const logoDarkUrl = branding?.logoDarkUrl ?? branding?.logoUrl ?? null;
  const logoLightUrl = branding?.logoLightUrl ?? null;
  return { logoLightUrl, logoDarkUrl };
}
