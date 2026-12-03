import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/super-admin-auth/apiClient";
import { SCHOOLS_ENDPOINTS } from "@/usersDashboard/super-admin/features/schools/api";
import { SCHOOLS_KEY, useSchools } from "@/usersDashboard/super-admin/features/schools/hooks/useSchools";
import type { ApiSchoolsOverviewResponse } from "@/usersDashboard/super-admin/features/schools/types";
import { PROBES } from "../probes";
import { runProbe } from "../runProbe";

// TODO: Delete this page, runProbe.ts and probes.ts once every endpoint is integrated.

const newStamp = () => String(Date.now()).slice(-8);

interface RawState {
  found: boolean;
  status?: string;
  name?: string;
  code?: string | null;
  totalSchools?: number;
  note?: string;
}

async function readRaw(tenantUuid: string): Promise<RawState> {
  try {
    const res = await apiFetch<ApiSchoolsOverviewResponse>(SCHOOLS_ENDPOINTS.LIST);
    const total = (res.data as unknown as { overview?: { total_schools?: number } }).overview?.total_schools;
    const hit = res.data.schools.results.find((s) => s.tenant_uuid === tenantUuid);
    if (!hit) return { found: false, totalSchools: total, note: "Not on page 1 of the overview list" };
    return {
      found: true,
      status: hit.status,
      name: hit.name,
      code: (hit as unknown as { code?: string | null }).code ?? null,
      totalSchools: total,
    };
  } catch (e) {
    return { found: false, note: e instanceof Error ? e.message : "overview call failed" };
  }
}

function createdUuid(raw: unknown): string {
  const data = (raw as { data?: { school?: { tenant_uuid?: string } } } | null)?.data;
  return data?.school?.tenant_uuid ?? "";
}

export default function EndpointProbePage() {
  const qc = useQueryClient();
  const { data, isLoading } = useSchools();
  const [probeId, setProbeId] = useState(PROBES[0].id);
  const [picked, setPicked] = useState("");
  const [override, setOverride] = useState("");
  const [confirm, setConfirm] = useState("");
  const [stamp, setStamp] = useState(newStamp);
  const [output, setOutput] = useState("Nothing yet. Pick a probe and run it.");
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const probe = PROBES.find((p) => p.id === probeId) ?? PROBES[0];
  const schools = useMemo(() => (data?.schools ?? []).filter((s) => s.tenantUuid), [data]);
  const school = schools.find((s) => s.tenantUuid === picked);
  const uuid = override.trim() || picked;
  const needsConfirm = probe.destructive && !override.trim();
  const confirmed = !needsConfirm || (school && confirm.trim() === school.name);
  const canRun = !running && confirmed && (!probe.needsSchool || Boolean(uuid));

  const run = async () => {
    setRunning(true);
    setCopied(false);
    const before = probe.needsSchool ? await readRaw(uuid) : await readRaw("");
    const ctx = {
      tenantUuid: uuid,
      schoolName: before.name ?? school?.name ?? "",
      schoolCode: before.code ?? "",
      stamp,
    };
    const { report, raw } = await runProbe(probe, ctx);
    const newUuid = createdUuid(raw);
    const after = await readRaw(probe.needsSchool ? uuid : newUuid);
    const full = {
      ...report,
      ctxUsed: ctx,
      dependency: { source: "GET /platform/schools/overview/", tenantUuid: uuid || null },
      createdTenantUuid: newUuid || null,
      stateBefore: probe.needsSchool ? before : { totalSchools: before.totalSchools },
      stateAfter: after,
    };
    const text = JSON.stringify(full, null, 2);
    console.log("PROBE_REPORT\n" + text);
    setOutput(text);
    await qc.invalidateQueries({ queryKey: SCHOOLS_KEY });
    if (newUuid) {
      setPicked(newUuid); // auto-select the school we just created
      setOverride("");
      setConfirm("");
    }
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

      <div className="flex items-center gap-3 text-xs text-text-secondary">
        <span>Session stamp: <code className="font-mono">{stamp}</code> (probe school code: probe{stamp})</span>
        <button type="button" onClick={() => setStamp(newStamp())} className="rounded-lg border border-border-line02 px-3 py-1">New stamp</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-label">School {probe.needsSchool ? "(required)" : "(not needed for this probe)"}</span>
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
        <button type="button" onClick={run} disabled={!canRun} className="rounded-xl bg-bg-dark px-6 py-2.5 text-sm text-white disabled:opacity-40">
          {running ? "Running…" : `Run ${probe.title}`}
        </button>
        <button type="button" onClick={copy} className="rounded-xl border border-border-line02 px-6 py-2.5 text-sm">{copied ? "Copied" : "Copy report"}</button>
      </div>

      <pre className="max-h-[60vh] overflow-auto rounded-2xl bg-bg-dark p-5 text-xs text-green-300">{output}</pre>
    </div>
  );
}