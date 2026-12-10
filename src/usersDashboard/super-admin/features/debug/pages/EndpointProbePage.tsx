import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { SCHOOLS_KEY, useSchools } from "@/usersDashboard/super-admin/features/schools/hooks/useSchools";
import { PROBES, type ProbeCtx } from "../probes";
import { readPlans, readSchool, readUser, type RawState } from "../readState";
import { runProbe } from "../runProbe";

// TODO: Delete this page, runProbe.ts, readState.ts and probes.ts once every endpoint is integrated.

const newStamp = () => String(Date.now()).slice(-8);
const PROTECTED_PLANS = new Set(["1", "2", "3", "4"]); // Free, Basic, Standard, Premium

function dig(raw: unknown, path: string[]): unknown {
  return path.reduce<unknown>(
    (o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined),
    raw
  );
}
const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

const input = "select-field w-full";

export default function EndpointProbePage() {
  const qc = useQueryClient();
  const { data, isLoading } = useSchools();
  const [probeId, setProbeId] = useState(PROBES[0].id);
  const [picked, setPicked] = useState("");
  const [override, setOverride] = useState("");
  const [confirm, setConfirm] = useState("");
  const [userId, setUserId] = useState("");
  const [planId, setPlanId] = useState("");
  const [sessionUuid, setSessionUuid] = useState("");
  const [stamp, setStamp] = useState(newStamp);
  const [output, setOutput] = useState("Nothing yet. Pick a probe and run it.");
  const [running, setRunning] = useState(false);
  const [copied, setCopied] = useState(false);

  const probe = PROBES.find((p) => p.id === probeId) ?? PROBES[0];
  const schools = useMemo(() => (data?.schools ?? []).filter((s) => s.tenantUuid), [data]);
  const school = schools.find((s) => s.tenantUuid === picked);
  const uuid = override.trim() || picked;
  const needsConfirm = probe.destructive && probe.needsSchool && !override.trim();
  const confirmed = !needsConfirm || Boolean(school && confirm.trim() === school.name);
  const planOk = !probe.needsPlan || (planId.trim() !== "" && !PROTECTED_PLANS.has(planId.trim()));
  const canRun =
    !running &&
    confirmed &&
    planOk &&
    (!probe.needsSchool || Boolean(uuid)) &&
    (!probe.needsUser || userId.trim() !== "") &&
    (!probe.needsSession || sessionUuid !== "");

  const read = (p: string, ctx: ProbeCtx): Promise<RawState> => {
    if (probe.group === "user") return readUser(ctx.tenantUuid, ctx.userId);
    if (probe.group === "plan") return readPlans(p);
    return readSchool(probe.needsSchool ? ctx.tenantUuid : "");
  };

  const run = async () => {
    setRunning(true);
    setCopied(false);
    const ctx: ProbeCtx = {
      tenantUuid: uuid,
      schoolName: school?.name ?? "",
      schoolCode: "",
      stamp,
      userId: userId.trim(),
      sessionUuid,
      planId: planId.trim(),
    };
    const before = await read(ctx.planId, ctx);
    if (probe.group === "school" && typeof before.name === "string") ctx.schoolName = before.name;
    const { report, raw } = await runProbe(probe, ctx);

    const newSchool = str(dig(raw, ["data", "school", "tenant_uuid"]));
    const newSession = str(dig(raw, ["data", "session_uuid"]));
    const newPlan = probe.id === "plans-create" ? str(dig(raw, ["data", "id"])) : "";
    const after = await read(newPlan || ctx.planId, ctx);

    const text = JSON.stringify(
      { ...report, ctxUsed: { ...ctx, sessionUuid: sessionUuid ? "[set]" : "" }, captured: { newSchool, newSession, newPlan }, stateBefore: before, stateAfter: after },
      null,
      2
    );
    console.log("PROBE_REPORT\n" + text);
    setOutput(text);
    await qc.invalidateQueries({ queryKey: SCHOOLS_KEY });
    if (newSchool) { setPicked(newSchool); setOverride(""); setConfirm(""); }
    if (newSession) setSessionUuid(newSession);
    if (newPlan) setPlanId(newPlan);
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
        <span>Session stamp: <code className="font-mono">{stamp}</code></span>
        <button type="button" onClick={() => setStamp(newStamp())} className="rounded-lg border border-border-line02 px-3 py-1">New stamp</button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-label">School {probe.needsSchool ? "(required)" : "(not needed)"}</span>
          <select value={picked} onChange={(e) => { setPicked(e.target.value); setConfirm(""); }} disabled={isLoading} className={input}>
            <option value="">{isLoading ? "Loading schools..." : "Select a school"}</option>
            {schools.map((s) => <option key={s.id} value={s.tenantUuid}>{s.name} · {s.status} · {s.tenantUuid.slice(0, 8)}</option>)}
          </select>
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-label">Override UUID (optional)</span>
          <input value={override} onChange={(e) => setOverride(e.target.value)} placeholder="00000000-0000-0000-0000-000000000000" className={`${input} font-mono text-xs`} />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-label">User id {probe.needsUser ? "(required)" : "(not needed)"}</span>
          <input value={userId} onChange={(e) => setUserId(e.target.value)} placeholder="e.g. 34" className={input} inputMode="numeric" />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium text-label">Plan id {probe.needsPlan ? "(probe plan only, not 1 to 4)" : "(filled by plans-create)"}</span>
          <input value={planId} onChange={(e) => setPlanId(e.target.value)} placeholder="e.g. 5" className={input} inputMode="numeric" />
        </label>
        <label className="space-y-1.5 text-sm md:col-span-2">
          <span className="font-medium text-label">Impersonation session uuid (filled by login-as)</span>
          <input value={sessionUuid} onChange={(e) => setSessionUuid(e.target.value)} className={`${input} font-mono text-xs`} />
        </label>
      </div>

      {probe.needsPlan && !planOk && (
        <p className="text-sm text-sa-red-text">Enter the probe plan id from plans-create. Plans 1 to 4 are protected.</p>
      )}
      {needsConfirm && school && (
        <label className="block space-y-1.5 text-sm">
          <span className="font-medium text-sa-red-text">This changes real data. Type “{school.name}” to enable the run.</span>
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} className={input} autoComplete="off" />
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