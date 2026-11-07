import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Inbox, Clock, AlertTriangle, Activity, CheckCircle2, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Kpi, PageHeader, Panel, PriorityBadge, StatusBadge, SimTag, ago } from "@/components/cb";
import { useStore, updateStatus, sendMessage } from "@/lib/store";
import { NGOS, PRIORITIES } from "@/lib/data";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/ngo")({ head: () => seo("NGO Dashboard", "Manage requests, resources and volunteers."), component: NgoDash });

function NgoDash() {
  const ngo = NGOS[0];
  const reqs = useStore((s) => s.requests);
  const vols = useStore((s) => s.volunteers);
  const acts = useStore((s) => s.activities);
  const [pf, setPf] = useState<string>("all");
  const mine = reqs.filter((r) => ngo.services.includes(r.category) || r.ngoId === ngo.id);
  const rows = mine.filter((r) => pf === "all" || r.priority === pf);
  return (
    <>
      <PageHeader title={ngo.name} sub={`Serving ${ngo.areas.join(", ")}`}><Button asChild><Link to="/app/cases" search={{ id: undefined }}>All cases</Link></Button></PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Kpi label="Total requests" value={mine.length} icon={<Inbox className="h-4 w-4" />} />
        <Kpi label="Pending" value={mine.filter((r) => ["Submitted", "AI Analyzed", "NGO Matched"].includes(r.status)).length} icon={<Clock className="h-4 w-4" />} tone="warning" />
        <Kpi label="High priority" value={mine.filter((r) => r.priority === "High" || r.priority === "Critical").length} icon={<AlertTriangle className="h-4 w-4" />} tone="critical" />
        <Kpi label="Active" value={mine.filter((r) => ["Accepted", "Assistance In Progress"].includes(r.status)).length} icon={<Activity className="h-4 w-4" />} />
        <Kpi label="Completed" value={mine.filter((r) => r.status === "Completed").length} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
      </div>
      <Panel title="Incoming requests" className="mt-6" action={<div className="flex gap-1">{["all", ...PRIORITIES].map((p) => <button key={p} onClick={() => setPf(p)} className={cn("rounded-md px-2 py-1 text-xs", pf === p ? "bg-primary text-primary-foreground" : "hover:bg-muted")}>{p === "all" ? "All" : p}</button>)}</div>}>
        <Table>
          <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Category</TableHead><TableHead>Area</TableHead><TableHead>Priority</TableHead><TableHead>Status</TableHead><TableHead>Received</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
          <TableBody>{rows.map((r) => <TableRow key={r.id}>
            <TableCell><Link to="/app/cases" search={{ id: r.id }} className="font-mono text-xs text-secondary hover:underline">{r.id}</Link></TableCell>
            <TableCell>{r.category}</TableCell><TableCell>{r.location}</TableCell><TableCell><PriorityBadge p={r.priority} /></TableCell><TableCell><StatusBadge s={r.status} /></TableCell><TableCell className="text-xs text-muted-foreground">{ago(r.createdAt)}</TableCell>
            <TableCell className="text-right">{["Submitted", "AI Analyzed", "NGO Matched"].includes(r.status) ? <div className="flex justify-end gap-1">
              <Button size="sm" onClick={() => { updateStatus(r.id, "Accepted", ngo.name); toast.success(`Accepted ${r.id}`); }}><Check className="h-3 w-3" />Accept</Button>
              <Button size="sm" variant="ghost" onClick={() => { sendMessage(r.id, ngo.name, "We can't take this case right now — routing to another verified NGO."); toast(`${r.id} returned for re-matching (not rejected)`); }}><X className="h-3 w-3" /></Button></div> : <span className="text-xs text-muted-foreground">—</span>}</TableCell>
          </TableRow>)}</TableBody>
        </Table>
      </Panel>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Resource availability">{ngo.resources.map((x) => <div key={x.name} className="mb-3"><div className="flex justify-between text-sm"><span>{x.name}</span><span className="font-semibold">{x.qty} {x.unit}</span></div><div className="mt-1 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-secondary" style={{ width: `${Math.min(100, x.qty / 2)}%` }} /></div></div>)}<div className="text-xs text-muted-foreground">Capacity {ngo.available}/{ngo.capacity}</div></Panel>
        <Panel title="Volunteers" action={<Link to="/app/volunteers" className="text-xs text-secondary">Manage</Link>}>{vols.filter((v) => v.active).slice(0, 5).map((v) => <div key={v.id} className="flex justify-between border-b py-2 text-sm last:border-0"><span>{v.name}</span><span className="text-xs text-muted-foreground">{v.location}</span></div>)}</Panel>
        <Panel title="AI recommendations" action={<SimTag />}>
          <ul className="space-y-2 text-sm"><li className="rounded-md bg-critical/10 p-2">{mine.filter((r) => r.priority === "Critical" && r.status !== "Completed").length} critical cases need human review today.</li><li className="rounded-md bg-muted p-2">Dry ration stock covers ~{Math.round(ngo.resources[1]?.qty ?? 0 / 3)} families — consider restock.</li><li className="rounded-md bg-muted p-2">Arjun Venkat and Balaji R are closest to Chennai Central cases.</li></ul>
          <div className="mt-4 text-xs font-semibold text-muted-foreground">Recent activity</div>{acts.slice(0, 3).map((a) => <div key={a.id} className="mt-1 text-xs">{a.agent}: {a.text}</div>)}
        </Panel>
      </div>
    </>
  );
}
