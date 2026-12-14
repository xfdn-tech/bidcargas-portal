import { headers } from "next/headers";
import { LoginForm } from "@/components/login-form";
import { LoginPageShell } from "@/components/login-page-shell";
import { resolveAccountSlugFromHostname } from "@/lib/account-slug";
import { serverApi } from "@/lib/server-api";

type PublicBrandingResponse = {
  slug?: string;
  name?: string;
  branding?: {
    brandName?: string | null;
    primaryColor?: string | null;
    logoLightUrl?: string | null;
    logoDarkUrl?: string | null;
  } | null;
};

type LoginPageProps = {
  searchParams: Promise<{ account?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const host = (await headers()).get("host")?.split(":")[0] ?? "";
  const queryAccount = (await searchParams).account?.trim().toLowerCase() ?? "";
  const accountSlug =
    resolveAccountSlugFromHostname(host) || queryAccount || "";

  const brandingPayload = accountSlug
    ? await serverApi<PublicBrandingResponse>("/public/account-branding", {
        searchParams: { slug: accountSlug },
      }).catch(() => null)
    : null;

  const brandName =
    brandingPayload?.branding?.brandName?.trim() ||
    brandingPayload?.name?.trim() ||
    accountSlug ||
    "BidCargas";

  return (
    <LoginPageShell
      brandName={brandName}
      branding={brandingPayload?.branding ?? null}
      primaryColor={brandingPayload?.branding?.primaryColor ?? undefined}
    >
      <LoginForm initialAccountSlug={accountSlug} />
    </LoginPageShell>
  );
}
