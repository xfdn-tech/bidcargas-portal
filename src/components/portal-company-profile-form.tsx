"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  FormActions,
  FormCard,
  FormSection,
  TextField,
} from "@/components/ui";
import { PortalLogoUploadField } from "@/components/portal-logo-upload-field";
import { api, getApiErrorMessage } from "@/lib/api";
import {
  resolveLogoUrls,
  type PortalCompanyProfile,
} from "@/lib/branding-types";

type Props = {
  initialProfile: PortalCompanyProfile;
  canManage: boolean;
};

const statusLabels: Record<string, string> = {
  trial: "Avaliação",
  active: "Ativa",
  blocked: "Bloqueada",
  cancelled: "Cancelada",
};

export function PortalCompanyProfileForm({ initialProfile, canManage }: Props) {
  const router = useRouter();
  const [profile, setProfile] = useState(initialProfile);
  const [brandName, setBrandName] = useState(profile.branding?.brandName ?? profile.name);
  const [primaryColor, setPrimaryColor] = useState(
    profile.branding?.primaryColor ?? "#d3ff01",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const { logoLightUrl, logoDarkUrl } = resolveLogoUrls(profile.branding);
  const whitelabelLocked = !profile.hasWhitelabelFeature;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canManage || whitelabelLocked) {
      return;
    }

    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      const updated = await api<PortalCompanyProfile>("/portal/company-profile", {
        method: "PATCH",
        json: {
          brandName: brandName.trim(),
          primaryColor: primaryColor.trim() || null,
        },
      });
      setProfile(updated);
      setSaved(true);
      router.refresh();
    } catch (requestError) {
      setError(
        getApiErrorMessage(requestError, "Não foi possível salvar a personalização."),
      );
    } finally {
      setLoading(false);
    }
  }

  function handleBrandingUpdated(next: PortalCompanyProfile) {
    setProfile(next);
    setBrandName(next.branding?.brandName ?? next.name);
    if (next.branding?.primaryColor) {
      setPrimaryColor(next.branding.primaryColor);
    }
    setSaved(true);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <FormCard>
        <FormSection
          title="Dados da empresa"
          description="Informações cadastrais vinculadas ao portal."
        >
          <dl className="grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Razão social
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">{profile.name}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Identificador
              </dt>
              <dd className="mt-1 font-mono text-sm">{profile.slug}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Documento
              </dt>
              <dd className="mt-1 text-sm">{profile.document}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                E-mail
              </dt>
              <dd className="mt-1 text-sm">{profile.email}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Status
              </dt>
              <dd className="mt-1 text-sm">
                {statusLabels[profile.status] ?? profile.status}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Plano
              </dt>
              <dd className="mt-1 text-sm">{profile.planName ?? "Sem plano vinculado"}</dd>
            </div>
          </dl>
        </FormSection>
      </FormCard>

      {whitelabelLocked ? (
        <Alert tone="warning" title="Recurso indisponível">
          Personalização da marca está disponível nos planos que incluem whitelabel.
          Você ainda pode consultar os dados da empresa nesta página.
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-6">
        <FormCard>
          <FormSection
            title="Marca no portal"
            description="Nome exibido e cor de destaque da interface."
          >
            {error ? <Alert tone="error">{error}</Alert> : null}
            {saved ? <Alert tone="success">Personalização atualizada.</Alert> : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                label="Nome da marca"
                value={brandName}
                onChange={(event) => setBrandName(event.target.value)}
                disabled={!canManage || whitelabelLocked}
                placeholder="Como sua empresa aparece no portal"
              />
              <TextField
                label="Cor primária"
                type="color"
                value={primaryColor}
                onChange={(event) => setPrimaryColor(event.target.value)}
                disabled={!canManage || whitelabelLocked}
              />
            </div>
          </FormSection>
        </FormCard>

        <FormCard>
          <FormSection
            title="Logos por tema"
            description="Envie uma versão para fundo claro e outra para fundo escuro. O portal alterna automaticamente conforme o tema."
          >
            <div className="grid gap-4 lg:grid-cols-2">
              <PortalLogoUploadField
                variant="light"
                title="Logo para modo claro"
                description="Use traços escuros ou coloridos legíveis em fundo claro."
                previewUrl={logoLightUrl}
                disabled={!canManage || whitelabelLocked}
                onUpdated={handleBrandingUpdated}
              />
              <PortalLogoUploadField
                variant="dark"
                title="Logo para modo escuro"
                description="Use versão clara ou monocromática legível em fundo escuro."
                previewUrl={logoDarkUrl}
                disabled={!canManage || whitelabelLocked}
                onUpdated={handleBrandingUpdated}
              />
            </div>
          </FormSection>
        </FormCard>

        {canManage && !whitelabelLocked ? (
          <FormActions
            primaryLabel="Salvar personalização"
            loading={loading}
            backHref="/portal"
            backLabel="Voltar ao painel"
          />
        ) : null}
      </form>
    </div>
  );
}
