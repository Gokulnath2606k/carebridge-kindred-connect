import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BadgeCheck, Users, Building2, Inbox, Bot, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Kpi, PageHeader, Panel, PriorityBadge, StatusBadge, ago } from "@/components/cb";
import { useStore } from "@/lib/store";
import { AUDIT, BENEFICIARIES, CATEGORIES, NGOS } from "@/lib/data";
import { useRole } from "./app";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/app/admin")({ head: () => seo("Admin", "Platform administration, verification and audit logs."), component: Admin });

function Admin() {
  const role = useRole();
  const reqs = useStore((s) => s.requests);
  const vols = useStore((s) => s.volunteers);
  const runs = useStore((s) => s.agentRuns);
  const [verified, setVerified] = useState<Record<string, boolean>>(Object.fromEntries(NGOS.map((n) => [n.id, n.verified])));
  const [audit, setAudit] = useState(AUDIT);
  const [settings, setSettings] = useState({ escalate: true, consent: true, dup: true, autoAssign: false });
  if (role !== "admin") return <Panel><p className="text-sm text-muted-foreground">Admin access only. Switch the "View as" role to Admin to explore.</p></Panel>;
  const log = (action: string) => setAudit((a) => [{ at: new Date().toISOString(), actor: "admin@demo.example", action }, ...a]);
  const flagged = reqs.filter((r) => r.flagged);
  return (
    <>
      <PageHeader title="Platform administration" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Kpi label="Beneficiaries" value={BENEFICIARIES.length} icon={<Users className="h-4 w-4" />} />
        <Kpi label="NGOs" value={NGOS.length} icon={<Building2 className="h-4 w-4" />} />
        <Kpi label="Volunteers" value={vols.length} icon={<Users className="h-4 w-4" />} />
        <Kpi label="Requests" value={reqs.length} icon={<Inbox className="h-4 w-4" />} />
        <Kpi label="Agent runs" value={Object.values(runs).reduce((a, b) => a + b, 0).toLocaleString()} icon={<Bot className="h-4 w-4" />} />
      </div>
      <Tabs defaultValue="ngos" className="mt-6">
        <TabsList className="flex-wrap"><TabsTrigger value="ngos">NGO verification</TabsTrigger><TabsTrigger value="users">Users</TabsTrigger><TabsTrigger value="review">Review queue</TabsTrigger><TabsTrigger value="audit">Audit log</TabsTrigger><TabsTrigger value="settings">Settings</TabsTrigger></TabsList>
        <TabsContent value="ngos"><Panel><Table><TableHeader><TableRow><TableHead>Organisation</TableHead><TableHead>Services</TableHead><TableHead>Base</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>{NGOS.map((n) => <TableRow key={n.id}><TableCell className="font-medium">{n.name}</TableCell><TableCell className="text-xs">{n.services.join(", ")}</TableCell><TableCell>{n.base}</TableCell>
            <TableCell>{verified[n.id] ? <span className="inline-flex items-center gap-1 text-xs text-success"><BadgeCheck className="h-4 w-4" />Verified</span> : <span className="text-xs text-warning">Pending</span>}</TableCell>
            <TableCell className="text-right"><Button size="sm" variant={verified[n.id] ? "outline" : "default"} onClick={() => { setVerified((v) => ({ ...v, [n.id]: !v[n.id] })); log(`${verified[n.id] ? "Revoked" : "Verified"} NGO ${n.id} ${n.name}`); toast.success("Updated"); }}>{verified[n.id] ? "Revoke" : "Verify"}</Button></TableCell></TableRow>)}</TableBody></Table></Panel></TabsContent>
        <TabsContent value="users"><Panel><Table><TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Name</TableHead><TableHead>Role</TableHead><TableHead>Area</TableHead></TableRow></TableHeader>
          <TableBody>{[...BENEFICIARIES.map((b) => ({ id: b.id, name: b.name, role: "Beneficiary", loc: b.location })), ...vols.map((v) => ({ id: v.id, name: v.name, role: "Volunteer", loc: v.location }))].map((u) => <TableRow key={u.id}><TableCell className="font-mono text-xs">{u.id}</TableCell><TableCell>{u.name}</TableCell><TableCell>{u.role}</TableCell><TableCell>{u.loc}</TableCell></TableRow>)}</TableBody></Table></Panel></TabsContent>
        <TabsContent value="review"><Panel title="Flagged & critical requests">
          {[...flagged, ...reqs.filter((r) => r.priority === "Critical" && !r.flagged)].map((r) => <div key={r.id} className="flex flex-wrap items-center gap-3 border-b py-3 last:border-0"><span className="font-mono text-xs">{r.id}</span><PriorityBadge p={r.priority} /><span className="flex-1 text-sm">{r.category} · {r.location}{r.flagged && <span className="ml-2 inline-flex items-center gap-1 text-xs text-warning"><AlertTriangle className="h-3 w-3" />{r.flagged}</span>}</span><StatusBadge s={r.status} /><Button size="sm" variant="outline" asChild><Link to="/app/cases" search={{ id: r.id }}>Review</Link></Button></div>)}
        </Panel></TabsContent>
        <TabsContent value="audit"><Panel>{audit.map((a, i) => <div key={i} className="flex flex-wrap justify-between gap-2 border-b py-2 text-sm last:border-0"><span>{a.action}</span><span className="text-xs text-muted-foreground">{a.actor} · {ago(a.at)}</span></div>)}</Panel></TabsContent>
        <TabsContent value="settings"><Panel className="space-y-4">
          {([["escalate", "Escalate Critical/High cases to human reviewers"], ["consent", "Require beneficiary consent before sharing details"], ["dup", "Duplicate request detection"], ["autoAssign", "Allow AI to auto-assign without human approval (not recommended)"]] as const).map(([k, l]) => <label key={k} className="flex items-center justify-between gap-4 text-sm">{l}<Switch checked={settings[k]} disabled={k === "autoAssign"} onCheckedChange={(v) => { setSettings((s) => ({ ...s, [k]: v })); log(`Setting "${l}" → ${v ? "on" : "off"}`); }} /></label>)}
          <div className="text-sm"><div className="font-semibold text-primary">Categories</div><div className="mt-2 flex flex-wrap gap-1">{CATEGORIES.map((c) => <span key={c} className="rounded-md bg-muted px-2 py-1 text-xs">{c}</span>)}</div></div>
        </Panel></TabsContent>
      </Tabs>
    </>
  );
}
