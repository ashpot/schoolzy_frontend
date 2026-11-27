import { tokenStorage } from "@/super-admin-auth/utils/tokenStorage";
import { redact } from "@/super-admin-auth/utils/debug";
import type { Probe } from "./probes";

export interface ProbeReport {
  probe: string;
  at: string;
  request: { method: string; url: string; authHeaderSent: boolean; body: unknown };
  response: {
    status: number | null;
    statusText: string;
    contentType: string | null;
    durationMs: number;
    body: unknown;
    nonJsonBody: string | null;
  };
  networkError: string | null;
}

// Raw fetch on purpose: apiFetch hides the status code, and the status code is what we need to see.
export async function runProbe(probe: Probe, tenantUuid: string): Promise<ProbeReport> {
  const url = probe.url(tenantUuid);
  const token = tokenStorage.get();
  const headers: Record<string, string> = { Accept: "application/json" };
  if (probe.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Token ${token}`;

  const started = performance.now();
  let status: number | null = null;
  let statusText = "";
  let contentType: string | null = null;
  let parsed: unknown = null;
  let rawText: string | null = null;
  let networkError: string | null = null;

  try {
    const res = await fetch(url, {
      method: probe.method,
      headers,
      body: probe.body === undefined ? undefined : JSON.stringify(probe.body),
    });
    status = res.status;
    statusText = res.statusText;
    contentType = res.headers.get("content-type");
    rawText = await res.text();
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  } catch (e) {
    networkError = e instanceof Error ? e.message : "Unknown network error";
  }

  return {
    probe: probe.id,
    at: new Date().toISOString(),
    request: { method: probe.method, url, authHeaderSent: Boolean(token), body: redact(probe.body) ?? null },
    response: {
      status,
      statusText,
      contentType,
      durationMs: Math.round(performance.now() - started),
      body: redact(parsed),
      nonJsonBody: parsed === null && rawText ? rawText.slice(0, 500) : null,
    },
    networkError,
  };
}