import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Send, Lock, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Panel, PriorityBadge, StatusBadge, SimTag, ago } from "@/components/cb";
import { useStore, updateStatus, assign, sendMessage } from "@/lib/store";
import { NGOS, PRIORITIES, STATUSES } from "@/lib/data";
import { useRole } from "./app";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/cases")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => ({ id: typeof s.id === "string" ? s.id : undefined }),
  head: () => seo("Case Management", "Track, approve and update assistance cases."),
  component: Cases,
});

function Cases() {
  const { id } = Route.useSearch();
  const nav = useNavigate();
  const role = useRole();
  const user = useStore((s) => s.user);
  const all = useStore((s) => s.requests);
  const vols = useStore((s) => s.volunteers);
  const [q, setQ] = useState(""); const [pf, setPf] = useState("all"); const [sf, setSf] = useState("all");
  const reqs = role === "beneficiary" ? all.filter((r) => r.beneficiaryId === "ME" || r.beneficiaryId === "B01") : all;
  const list = reqs.filter((r) => (pf === "all" || r.priority === pf) && (sf === "all" || r.status === sf) && `${r.id} ${r.category} ${r.location}`.toLowerCase().includes(q.toLowerCase()));
  const sel = reqs.find((r) => r.id === id) ?? list[0];
  const canEdit = role === "ngo" || role === "admin";
  const actor = user?.name ?? role;
  const [msg, setMsg] = useState("");
  const idx = sel ? STATUSES.indexOf(sel.status) : 0;
  const next = sel && idx < 5 ? STATUSES[idx + 1] : null;
  const showPII = canEdit && sel?.consent;

  return (
    <>
      <PageHeader title="Case management" sub="Statuses move Submitted → Completed. Humans approve assignments." />
      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-2">
          <div className="mb-3 flex flex-wrap gap-2">
            <Input placeholder="Search ID, category, area" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-40 flex-1" />
            <Select value={pf} onValueChange={setPf}><SelectTrigger className="w-28"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Priority</SelectItem>{PRIORITIES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>
            <Select value={sf} onValueChange={setSf}><SelectTrigger className="w-32"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Status</SelectItem>{STATUSES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent></Select>
          </div>
          <div className="max-h-[70vh] divide-y overflow-auto">
            {list.length === 0 && <p className="py-8 text-center text-sm text-muted-foreground">No cases match these filters.</p>}
            {list.map((r) => <button key={r.id} onClick={() => nav({ to: "/app/cases", search: { id: r.id } })} className={cn("w-full px-2 py-3 text-left hover:bg-muted/50", sel?.id === r.id && "bg-accent/60")}>
              <div className="flex items-center justify-between gap-2"><span className="font-mono text-xs">{r.id}</span><PriorityBadge p={r.priority} /></div>
              <div className="mt-1 text-sm font-medium text-primary">{r.category} · {r.location}</div>
              <div className="mt-1 flex items-center justify-between"><StatusBadge s={r.status} /><span className="text-xs text-muted-foreground">{ago(r.createdAt)}</span></div>
            </button>)}
          </div>
        </Panel>
        {sel && <div className="space-y-6 lg:col-span-3">
          <Panel title={`${sel.id} · ${sel.category}`} action={<PriorityBadge p={sel.priority} />}>
            {sel.flagged && <p className="mb-3 flex gap-2 rounded-md bg-warning/15 p-2 text-xs"><AlertTriangle className="h-4 w-4" />{sel.flagged}</p>}
            <div className="flex gap-1">{STATUSES.map((s, i) => <div key={s} className="flex-1"><div className={cn("h-1.5 rounded-full", i <= idx ? "bg-secondary" : "bg-muted")} /><div className={cn("mt-1 hidden text-[10px] md:block", i <= idx ? "text-primary" : "text-muted-foreground")}>{s}</div></div>)}</div>
            <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-muted-foreground">Beneficiary</dt><dd className="font-medium">{showPII || role === "beneficiary" ? `${sel.name} · ${sel.phone}` : <span className="inline-flex items-center gap-1 text-muted-foreground"><Lock className="h-3 w-3" />Protected</span>}</dd></div>
              <div><dt className="text-muted-foreground">Household</dt><dd className="font-medium">{sel.family} people · {sel.dependents} dependents</dd></div>
              <div><dt className="text-muted-foreground">Assigned NGO</dt><dd className="font-medium">{NGOS.find((n) => n.id === sel.ngoId)?.name ?? "—"}</dd></div>
              <div><dt className="text-muted-foreground">Volunteer</dt><dd className="font-medium">{vols.find((v) => v.id === sel.volunteerId)?.name ?? "—"}</dd></div>
              <div className="sm:col-span-2"><dt className="text-muted-foreground">Description</dt><dd>{sel.description}</dd></div>
              <div className="sm:col-span-2 rounded-lg bg-accent/60 p-3"><dt className="flex items-center gap-2 text-xs font-semibold text-accent-foreground">AI recommendation <SimTag /></dt><dd className="mt-1 text-sm">{sel.aiNote}</dd></div>
            </dl>
            {canEdit && <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
              <Select value={sel.ngoId ?? ""} onValueChange={(v) => { assign(sel.id, { ngoId: v }, actor); toast.success("NGO assigned"); }}><SelectTrigger className="w-52"><SelectValue placeholder="Assign NGO" /></SelectTrigger><SelectContent>{NGOS.filter((n) => n.verified && n.services.includes(sel.category)).map((n) => <SelectItem key={n.id} value={n.id}>{n.name}</SelectItem>)}</SelectContent></Select>
              <Select value={sel.volunteerId ?? ""} onValueChange={(v) => { assign(sel.id, { volunteerId: v }, actor); toast.success("Volunteer assigned"); }}><SelectTrigger className="w-44"><SelectValue placeholder="Assign volunteer" /></SelectTrigger><SelectContent>{vols.filter((v) => v.active).map((v) => <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>)}</SelectContent></Select>
              {next && <Button onClick={() => { updateStatus(sel.id, next, actor); toast.success(`${sel.id} → ${next}. Beneficiary notified.`); }}><Check />{next === "Accepted" ? "Approve & accept" : `Mark ${next}`}</Button>}
            </div>}
            {role === "volunteer" && sel.status === "Assistance In Progress" && <Button className="mt-4" onClick={() => updateStatus(sel.id, "Completed", actor)}>Confirm delivered</Button>}
          </Panel>
          <div className="grid gap-6 md:grid-cols-2">
            <Panel title="Case timeline">
              <ol className="relative space-y-4 border-l pl-4">{[...sel.timeline].reverse().map((t, i) => <li key={i} className="text-sm"><span className="absolute -left-1.5 mt-1 h-3 w-3 rounded-full border-2 border-card bg-secondary" /><div className="font-medium text-primary">{t.text}</div><div className="text-xs text-muted-foreground">{t.by} · {ago(t.at)}</div></li>)}</ol>
            </Panel>
            <Panel title="Communication">
              <div className="max-h-64 space-y-2 overflow-auto">{sel.messages.length === 0 && <p className="text-sm text-muted-foreground">No messages yet.</p>}{sel.messages.map((m, i) => <div key={i} className="rounded-lg bg-muted p-2 text-sm"><div className="text-xs font-semibold text-primary">{m.from}</div>{m.text}</div>)}</div>
              <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!msg.trim()) return; sendMessage(sel.id, actor, msg.trim()); setMsg(""); }}><Input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Write a message" /><Button size="icon" type="submit" aria-label="Send"><Send className="h-4 w-4" /></Button></form>
            </Panel>
          </div>
        </div>}
      </div>
    </>
  );
}
