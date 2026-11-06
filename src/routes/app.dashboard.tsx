import { createFileRoute, Link } from "@tanstack/react-router";
import { FilePlus2, Clock, CheckCircle2, Inbox, AlertTriangle, ListChecks, Star, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Kpi, PageHeader, Panel, PriorityBadge, StatusBadge, SimTag, ago } from "@/components/cb";
import { useStore } from "@/lib/store";
import { useRole } from "./app";
import { NGOS, STATUSES, distanceKm } from "@/lib/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/app/dashboard")({ head: () => seo("Dashboard", "Your CareBridge AI dashboard."), component: Dashboard });

function Dashboard() {
  const role = useRole();
  if (role === "volunteer") return <VolunteerDash />;
  if (role === "ngo" || role === "admin") return <OpsDash />;
  return <BeneficiaryDash />;
}

function BeneficiaryDash() {
  const user = useStore((s) => s.user);
  const all = useStore((s) => s.requests);
  const notes = useStore((s) => s.notifications);
  const mine = all.filter((r) => r.beneficiaryId === "B01" || r.beneficiaryId === "ME");
  const loc = mine[0]?.location ?? "Chennai Central";
  const nearby = [...NGOS].filter((n) => n.verified).sort((a, b) => distanceKm(loc, a.base) - distanceKm(loc, b.base)).slice(0, 3);
  return (
    <>
      <PageHeader title={`Vanakkam, ${user?.name.split(" ")[0] ?? "there"}`} sub="Here's the latest on your requests."><Button asChild><Link to="/app/request"><FilePlus2 />New request</Link></Button></PageHeader>
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Requests submitted" value={mine.length} icon={<Inbox className="h-4 w-4" />} />
        <Kpi label="Active" value={mine.filter((r) => r.status !== "Completed").length} icon={<Clock className="h-4 w-4" />} tone="warning" />
        <Kpi label="Completed" value={mine.filter((r) => r.status === "Completed").length} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="My requests" className="lg:col-span-2">
          {mine.length === 0 ? <p className="text-sm text-muted-foreground">No requests yet.</p> : <div className="space-y-4">{mine.map((r) => {
            const idx = STATUSES.indexOf(r.status);
            return <div key={r.id} className="rounded-lg border p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><div className="font-semibold text-primary">{r.id} · {r.category}</div><StatusBadge s={r.status} /></div>
              <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>
              <div className="mt-3 flex gap-1">{STATUSES.map((s, i) => <div key={s} title={s} className={`h-1.5 flex-1 rounded-full ${i <= idx ? "bg-secondary" : "bg-muted"}`} />)}</div>
            </div>; })}</div>}
        </Panel>
        <Panel title="Recent notifications">{notes.slice(0, 5).map((n) => <div key={n.id} className="border-b py-2 text-sm last:border-0">{n.text}<div className="text-xs text-muted-foreground">{ago(n.at)}</div></div>)}</Panel>
        <Panel title="Nearby recommended NGOs" action={<SimTag />} className="lg:col-span-3">
          <div className="grid gap-3 md:grid-cols-3">{nearby.map((n) => <div key={n.id} className="rounded-lg border p-4"><div className="flex items-center gap-1 font-semibold text-primary">{n.name}<BadgeCheck className="h-4 w-4 text-secondary" /></div><div className="text-xs text-muted-foreground">{n.base} · {distanceKm(loc, n.base)} km · {n.services.join(", ")}</div></div>)}</div>
        </Panel>
      </div>
    </>
  );
}

function OpsDash() {
  const reqs = useStore((s) => s.requests);
  const acts = useStore((s) => s.activities);
  const urgent = reqs.filter((r) => (r.priority === "Critical" || r.priority === "High") && r.status !== "Completed");
  return (
    <>
      <PageHeader title="Operations overview" sub="Requests across your service areas."><Button variant="outline" asChild><Link to="/app/cases">Open cases</Link></Button><Button asChild><Link to="/app/agents">AI Control Center</Link></Button></PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Total requests" value={reqs.length} icon={<Inbox className="h-4 w-4" />} />
        <Kpi label="Needs human review" value={urgent.length} icon={<AlertTriangle className="h-4 w-4" />} tone="critical" />
        <Kpi label="In progress" value={reqs.filter((r) => r.status === "Assistance In Progress").length} icon={<Clock className="h-4 w-4" />} tone="warning" />
        <Kpi label="Completed" value={reqs.filter((r) => r.status === "Completed").length} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Priority queue" className="lg:col-span-2" action={<SimTag />}>
          <div className="divide-y">{urgent.slice(0, 7).map((r) => <Link key={r.id} to="/app/cases" search={{ id: r.id }} className="flex flex-wrap items-center gap-3 py-3 hover:bg-muted/50">
            <span className="w-20 font-mono text-xs text-muted-foreground">{r.id}</span><PriorityBadge p={r.priority} /><span className="flex-1 text-sm">{r.category} · {r.location}</span><StatusBadge s={r.status} /></Link>)}</div>
        </Panel>
        <Panel title="Agent activity">{acts.slice(0, 7).map((a) => <div key={a.id} className="border-b py-2 text-sm last:border-0"><span className="font-semibold text-primary">{a.agent}</span> — {a.text}<div className="text-xs text-muted-foreground">{ago(a.at)}</div></div>)}</Panel>
      </div>
    </>
  );
}

function VolunteerDash() {
  const reqs = useStore((s) => s.requests);
  const vols = useStore((s) => s.volunteers);
  const me = vols[0];
  const tasks = reqs.filter((r) => r.volunteerId === me.id);
  return (
    <>
      <PageHeader title={`Hi ${me.name.split(" ")[0]}`} sub={`${me.skills.join(" · ")} · ${me.location} · ${me.availability}`} />
      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi label="Assigned tasks" value={tasks.filter((t) => t.status !== "Completed").length} icon={<ListChecks className="h-4 w-4" />} />
        <Kpi label="Completed contributions" value={me.completed + tasks.filter((t) => t.status === "Completed").length} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
        <Kpi label="Rating" value={me.rating.toFixed(1)} icon={<Star className="h-4 w-4" />} tone="warning" />
      </div>
      <Panel title="My tasks" className="mt-6">
        {tasks.length === 0 ? <p className="text-sm text-muted-foreground">No tasks assigned yet.</p> : tasks.map((t) => <div key={t.id} className="flex flex-wrap items-center gap-3 border-b py-3 last:border-0"><span className="font-mono text-xs">{t.id}</span><span className="flex-1 text-sm">{t.category} · {t.location}</span><StatusBadge s={t.status} /><Button size="sm" variant="outline" asChild><Link to="/app/cases" search={{ id: t.id }}>Open</Link></Button></div>)}
      </Panel>
    </>
  );
}
