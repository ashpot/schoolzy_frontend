import { tokenStorage } from "@/super-admin-auth/utils/tokenStorage";
import { redact } from "@/super-admin-auth/utils/debug";
import type { Probe, ProbeCtx } from "./probes";

export interface ProbeReport {
  probe: string;
  at: string;
  request: { method: string; url: string; authHeaderSent: boolean; asFormData: boolean; body: unknown };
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

export interface ProbeResult {
  report: ProbeReport;
  raw: unknown; // unredacted parsed body, used by the page to read ids (never printed)
}

function toFormData(fields: Record<string, unknown>): FormData {
  const fd = new FormData();
  Object.entries(fields).forEach(([k, v]) => fd.append(k, String(v)));
  return fd;
}

// Raw fetch on purpose: apiFetch hides the status code, and the status code is what we need to see.
export async function runProbe(probe: Probe, ctx: ProbeCtx): Promise<ProbeResult> {
  const url = probe.url(ctx);
  const token = tokenStorage.get();
  const fields = probe.body?.(ctx);
  const asForm = Boolean(probe.form && fields);

  const headers: Record<string, string> = { Accept: "application/json" };
  // Never set Content-Type for FormData: the browser adds the multipart boundary.
  if (fields && !asForm) headers["Content-Type"] = "application/json";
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
      body: !fields ? undefined : asForm ? toFormData(fields) : JSON.stringify(fields),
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

  const report: ProbeReport = {
    probe: probe.id,
    at: new Date().toISOString(),
    request: { method: probe.method, url, authHeaderSent: Boolean(token), asFormData: asForm, body: redact(fields) ?? null },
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

  return { report, raw: parsed };
}