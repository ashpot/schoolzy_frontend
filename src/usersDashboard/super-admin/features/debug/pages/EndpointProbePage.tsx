import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/super-admin-auth/apiClient";
import { SCHOOLS_ENDPOINTS } from "@/usersDashboard/super-admin/features/schools/api";
import { SCHOOLS_KEY, useSchools } from "@/usersDashboard/super-admin/features/schools/hooks/useSchools";
import type { ApiSchoolsOverviewResponse } from "@/usersDashboard/super-admin/features/schools/types";
import { PROBES } from "../probes";
import { runProbe } from "../runProbe";

// TODO: Delete this page, runProbe.ts and probes.ts once every endpoint is integrated.

async function readRaw(tenantUuid: string) {
  try {
    const res = await apiFetch<ApiSchoolsOverviewResponse>(SCHOOLS_ENDPOINTS.LIST);
    const hit = res.data.schools.results.find((s) => s.tenant_uuid === tenantUuid);
    return hit
      ? { found: true, status: hit.status, name: hit.name }
      : { found: false, note: "Not on page 1 of the overview list" };
  } catch (e) {
    return { found: false, note: e instanceof Error ? e.message : "overview call failed" };
  }
}

export default function EndpointProbePage() {
  const qc = useQueryClient();
  const { data, isLoading } = useSchools();
  const [probeId, setProbeId] = useState(PROBES[0].id);
  const [picked, setPicked] = useState("");
  const [override, setOverride] = useState("");
  const [confirm, setConfirm] = useState("");
  const [output, setOutput] = useState("Nothing yet. Pick a school and run the probe.");
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const probe = PROBES.find((p) => p.id === probeId) ?? PROBES[0];
  const schools = useMemo(() => (data?.schools ?? []).filter((s) => s.tenantUuid), [data]);
  const school = schools.find((s) => s.tenantUuid === picked);
  const uuid = override.trim() || picked;
  const needsConfirm = probe.destructive && !override.trim();
  const confirmed = !needsConfirm || (school && confirm.trim() === school.name);

  const run = async () => {
    setRunning(true);
    setCopied(false);
    const before = await readRaw(uuid);
    const report = await runProbe(probe, uuid);
    const after = await readRaw(uuid);
    const full = { ...report, dependency: { source: "GET /platform/schools/overview/", tenantUuid: uuid }, stateBefore: before, stateAfter: after };
    const text = JSON.stringify(full, null, 2);
    console.log("PROBE_REPORT\n" + text);
    setOutput(text);
    await qc.invalidateQueries({ queryKey: SCHOOLS_KEY });
    setRunning(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
    } catch {
      /* select the text manually */
    }
  };

  return (
    <div className="dashboard-p space-y-5">
      <h1 className="page-title">Endpoint Probe</h1>
      <p className="text-sm text-text-secondary">{probe.note}</p>

      <select value={probeId} onChange={(e) => setProbeId(e.target.value)} className="select-field" aria-label="Probe">
        {PROBES.map((p) => <option key={p.id} value={p.id}>{p.method} · {p.title}</option>)}
      </select>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-label">School (tenant_uuid comes from the overview call)</span>
          <select value={picked} onChange={(e) => { setPicked(e.target.value); setConfirm(""); }} disabled={isLoading} className="select-field w-full">
            <option value="">{isLoading ? "Loading schools..." : "Select a school"}</option>
            {schools.map((s) => <option key={s.id} value={s.tenantUuid}>{s.name} · {s.status} · {s.tenantUuid.slice(0, 8)}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-label">Override UUID (optional, to test a bad id)</span>
          <input value={override} onChange={(e) => setOverride(e.target.value)} placeholder="00000000-0000-0000-0000-000000000000" className="select-field w-full font-mono text-xs" />
        </label>
      </div>

      {needsConfirm && school && (
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-sa-red-text">This changes real data. Type “{school.name}” to enable the run.</span>
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className="select-field w-full" autoComplete="off" />
        </label>
      )}

      <div className="flex gap-3">
        <button type="button" onClick={run} disabled={running || !uuid || !confirmed} className="rounded-xl bg-bg-dark px-6 py-2.5 text-sm text-white disabled:opacity-40">
          {running ? "Running…" : `Run ${probe.title}`}
        </button>
        <button type="button" onClick={copy} className="rounded-xl border border-border-line02 px-6 py-2.5 text-sm">{copied ? "Copied" : "Copy report"}</button>
      </div>

      <pre className="max-h-[60vh] overflow-auto rounded-2xl bg-bg-dark p-5 text-xs text-green-300">{output}</pre>
    </div>
  );
}