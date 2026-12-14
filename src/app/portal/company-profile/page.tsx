import { PortalCompanyProfileForm } from "@/components/portal-company-profile-form";
import { PageHeader } from "@/components/ui/page-header";
import { getSessionUser, requirePortalUser } from "@/lib/auth-server";
import type { PortalCompanyProfile } from "@/lib/branding-types";
import { serverApi } from "@/lib/server-api";

export default async function PortalCompanyProfilePage() {
  await requirePortalUser();
  const session = await getSessionUser();
  const canManage =
    session?.role === "account_admin" || session?.role === "super_admin";

  const profile = await serverApi<PortalCompanyProfile>("/portal/company-profile");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Perfil da empresa"
        description="Consulte os dados cadastrais e personalize a marca exibida no portal."
      />
      <PortalCompanyProfileForm initialProfile={profile} canManage={canManage} />
    </div>
  );
}
