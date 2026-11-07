import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";
import { Users, Inbox, CheckCircle2, Building2, HandHeart, Timer } from "lucide-react";
import { Kpi, PageHeader, Panel, SimTag } from "@/components/cb";
import { useStore } from "@/lib/store";
import { CATEGORIES, LOCATIONS, MONTHLY, NGOS, PRIORITIES } from "@/lib/data";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/app/analytics")({ head: () => seo("Impact Analytics", "Humanitarian impact across requests, NGOs and volunteers."), component: Analytics });

const C = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--muted-foreground)"];
const tip = { contentStyle: { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 } };

function Analytics() {
  const reqs = useStore((s) => s.requests);
  const vols = useStore((s) => s.volunteers);
  const done = reqs.filter((r) => r.status === "Completed");
  const people = 12480 + done.reduce((s, r) => s + r.family, 0);
  const byCat = CATEGORIES.map((c) => ({ name: c, value: reqs.filter((r) => r.category === c).length }));
  const byLoc = LOCATIONS.map((l) => ({ name: l, requests: reqs.filter((r) => r.location === l).length }));
  const byPrio = PRIORITIES.map((p) => ({ name: p, value: reqs.filter((r) => r.priority === p).length }));
  const ngoPerf = NGOS.filter((n) => n.verified).slice(0, 7).map((n) => ({ name: n.short, completed: reqs.filter((r) => r.ngoId === n.id && r.status === "Completed").length + Math.round(n.rating * 8), hrs: n.responseHrs }));
  const volC = vols.map((v) => ({ name: v.name.split(" ")[0], tasks: v.completed }));
  const status = [{ name: "Completed", value: done.length }, { name: "Pending", value: reqs.length - done.length }];
  const top = [...byCat].sort((a, b) => b.value - a.value)[0];
  return (
    <>
      <PageHeader title="Impact analytics" sub="Combines historical demo figures with live in-app cases." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        <Kpi label="Beneficiaries supported" value={people.toLocaleString()} icon={<Users className="h-4 w-4" />} />
        <Kpi label="Requests received" value={(1307 + reqs.length).toLocaleString()} icon={<Inbox className="h-4 w-4" />} />
        <Kpi label="Delivered" value={(1067 + done.length).toLocaleString()} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
        <Kpi label="NGO partners" value={NGOS.filter((n) => n.verified).length} icon={<Building2 className="h-4 w-4" />} />
        <Kpi label="Active volunteers" value={vols.filter((v) => v.active).length} icon={<HandHeart className="h-4 w-4" />} />
        <Kpi label="Avg response" value="4.2 h" icon={<Timer className="h-4 w-4" />} tone="warning" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="Monthly assistance requests" className="lg:col-span-2"><ResponsiveContainer height={260}><LineChart data={MONTHLY}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip {...tip} /><Legend /><Line dataKey="requests" stroke="var(--chart-1)" strokeWidth={2} /><Line dataKey="completed" stroke="var(--chart-2)" strokeWidth={2} /></LineChart></ResponsiveContainer></Panel>
        <Panel title="Completed vs pending (live)"><ResponsiveContainer height={260}><PieChart><Pie data={status} dataKey="value" innerRadius={60} outerRadius={95} paddingAngle={3}>{status.map((_, i) => <Cell key={i} fill={C[i + 1]} />)}</Pie><Tooltip {...tip} /><Legend /></PieChart></ResponsiveContainer></Panel>
        <Panel title="Assistance by category"><ResponsiveContainer height={260}><PieChart><Pie data={byCat} dataKey="value" outerRadius={95}>{byCat.map((_, i) => <Cell key={i} fill={C[i]} />)}</Pie><Tooltip {...tip} /></PieChart></ResponsiveContainer></Panel>
        <Panel title="Regional distribution" className="lg:col-span-2"><ResponsiveContainer height={260}><BarChart data={byLoc}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="name" fontSize={11} /><YAxis fontSize={12} allowDecimals={false} /><Tooltip {...tip} /><Bar dataKey="requests" fill="var(--chart-3)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></Panel>
        <Panel title="NGO performance"><ResponsiveContainer height={240}><BarChart data={ngoPerf} layout="vertical"><XAxis type="number" fontSize={12} /><YAxis type="category" dataKey="name" fontSize={12} width={30} /><Tooltip {...tip} /><Bar dataKey="completed" fill="var(--chart-2)" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></Panel>
        <Panel title="Volunteer contributions"><ResponsiveContainer height={240}><BarChart data={volC}><XAxis dataKey="name" fontSize={10} /><YAxis fontSize={12} /><Tooltip {...tip} /><Bar dataKey="tasks" fill="var(--chart-1)" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></Panel>
        <Panel title="Priority distribution"><ResponsiveContainer height={240}><BarChart data={byPrio}><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} allowDecimals={false} /><Tooltip {...tip} /><Bar dataKey="value" radius={[6, 6, 0, 0]}>{byPrio.map((_, i) => <Cell key={i} fill={["var(--critical)", "var(--warning)", "var(--sky)", "var(--muted-foreground)"][i]} />)}</Bar></BarChart></ResponsiveContainer></Panel>
        <Panel title="Impact report" action={<SimTag />} className="lg:col-span-3">
          <div className="grid gap-4 text-sm md:grid-cols-3">
            <div><div className="font-semibold text-primary">Key findings</div><ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground"><li>{top.name} is the most requested category ({top.value} live cases).</li><li>{done.length} of {reqs.length} live cases completed ({Math.round((done.length / reqs.length) * 100)}%).</li><li>October volumes rose 16% month-on-month.</li></ul></div>
            <div><div className="font-semibold text-primary">Risks</div><ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground"><li>Marina Medical Aid is at capacity for clinic slots.</li><li>Shelter capacity in Tambaram is under 15%.</li></ul></div>
            <div><div className="font-semibold text-primary">Suggestions</div><ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground"><li>Recruit 3+ medical volunteers for south Chennai.</li><li>Partner a second shelter NGO before monsoon peak.</li></ul></div>
          </div>
        </Panel>
      </div>
    </>
  );
}
