"use client";

import Image from "next/image";
import { ChangeEvent, useRef, useState } from "react";
import { Alert, Button } from "@/components/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { api, apiFormData, getApiErrorMessage } from "@/lib/api";
import type { PortalCompanyProfile } from "@/lib/branding-types";
import { cn } from "@/lib/cn";

type LogoVariant = "light" | "dark";

type PortalLogoUploadFieldProps = {
  variant: LogoVariant;
  title: string;
  description: string;
  previewUrl: string | null;
  disabled?: boolean;
  onUpdated: (profile: PortalCompanyProfile) => void;
};

const variantLabels: Record<LogoVariant, string> = {
  light: "Modo claro",
  dark: "Modo escuro",
};

export function PortalLogoUploadField({
  variant,
  title,
  description,
  previewUrl,
  disabled = false,
  onUpdated,
}: PortalLogoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || disabled) {
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const profile = await apiFormData<PortalCompanyProfile>(
        `/portal/company-profile/logo/${variant}`,
        formData,
      );
      onUpdated(profile);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Não foi possível enviar a imagem."));
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    setRemoving(true);
    setError(null);
    try {
      const profile = await api<PortalCompanyProfile>(
        `/portal/company-profile/logo/${variant}`,
        { method: "DELETE" },
      );
      onUpdated(profile);
      setConfirmRemove(false);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, "Não foi possível remover a logo."));
    } finally {
      setRemoving(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div>
        <p className="text-sm font-semibold text-foreground">{title}</p>
        <p className="mt-1 text-sm text-muted">{description}</p>
        <p className="mt-1 text-xs text-muted">
          PNG, JPEG, WebP ou SVG · até 2 MB · {variantLabels[variant]}
        </p>
      </div>

      <div
        className={cn(
          "flex min-h-28 items-center justify-center rounded-lg border border-dashed border-border bg-surface/60 p-4",
          previewUrl ? "bg-card" : "",
        )}
      >
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt=""
            width={180}
            height={72}
            className="max-h-20 w-auto object-contain"
            unoptimized
          />
        ) : (
          <p className="text-sm text-muted">Nenhuma logo enviada</p>
        )}
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="hidden"
          onChange={(event) => void handleFileChange(event)}
        />
        <Button
          type="button"
          variant="secondary"
          loading={uploading}
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          {previewUrl ? "Substituir imagem" : "Enviar imagem"}
        </Button>
        {previewUrl ? (
          <Button
            type="button"
            variant="ghost"
            disabled={disabled || uploading}
            onClick={() => setConfirmRemove(true)}
          >
            Remover
          </Button>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmRemove}
        title="Remover logo"
        description="A imagem deixa de aparecer no portal neste tema."
        confirmLabel="Remover"
        tone="danger"
        loading={removing}
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() => void handleRemove()}
      />
    </div>
  );
}
