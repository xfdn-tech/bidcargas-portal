import type { NextRequest } from "next/server";

const LOOPBACK_HOSTS = new Set(["0.0.0.0", "127.0.0.1", "localhost", "::", "[::]"]);

function isPublicHost(host: string): boolean {
  const hostname = host.split(":")[0]?.replace(/^\[|\]$/g, "") ?? "";
  return Boolean(hostname) && !LOOPBACK_HOSTS.has(hostname);
}

function firstHeaderValue(request: NextRequest, name: string): string | null {
  const value = request.headers.get(name)?.split(",")[0]?.trim();
  return value || null;
}

function configuredPublicOrigin(): string | null {
  const configured = (
    process.env.PORTAL_PUBLIC_URL ??
    process.env.PORTAL_URL ??
    ""
  ).trim();
  return configured ? configured.replace(/\/$/, "") : null;
}

/** Origem pública do portal. Evita Location: http://0.0.0.0 quando HOSTNAME é o bind do container. */
export function resolvePublicOrigin(request: NextRequest): string {
  const forwardedHost = firstHeaderValue(request, "x-forwarded-host");
  const forwardedProto = firstHeaderValue(request, "x-forwarded-proto");

  if (forwardedHost && isPublicHost(forwardedHost)) {
    const proto =
      forwardedProto || (process.env.NODE_ENV === "production" ? "https" : "http");
    return `${proto}://${forwardedHost}`;
  }

  const host = request.headers.get("host")?.trim();
  if (host && isPublicHost(host)) {
    const proto =
      forwardedProto ||
      request.nextUrl.protocol.replace(":", "") ||
      (process.env.NODE_ENV === "production" ? "https" : "http");
    return `${proto}://${host}`;
  }

  return (
    configuredPublicOrigin() ??
    (process.env.NODE_ENV === "production"
      ? "https://app.bidcargas.com"
      : "http://localhost:3052")
  );
}
