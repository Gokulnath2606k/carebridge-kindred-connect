import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/cb";
import { useStore, assign, toggleVolunteer } from "@/lib/store";
import { useRole } from "./app";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/app/volunteers")({ head: () => seo("Volunteer Management", "Volunteer skills, availability and task assignment."), component: Volunteers });

function Volunteers() {
  const vols = useStore((s) => s.volunteers);
  const reqs = useStore((s) => s.requests);
  const user = useStore((s) => s.user);
  const role = useRole();
  const [q, setQ] = useState("");
  const open = reqs.filter((r) => ["Accepted", "NGO Matched", "Assistance In Progress"].includes(r.status));
  const list = vols.filter((v) => `${v.name} ${v.skills.join(" ")} ${v.location}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="Volunteers" sub={`${vols.filter((v) => v.active).length} active of ${vols.length}`}><Input placeholder="Search name, skill, area" value={q} onChange={(e) => setQ(e.target.value)} className="w-64" /></PageHeader>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((v) => { const tasks = reqs.filter((r) => r.volunteerId === v.id); return (
          <div key={v.id} className="rounded-xl border bg-card p-5 shadow-card">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full bg-accent font-semibold text-accent-foreground">{v.name.split(" ").map((x) => x[0]).join("")}</span>
              <div className="flex-1"><div className="font-semibold text-primary">{v.name}</div><div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{v.location} · {v.availability}</div></div>
              {role !== "beneficiary" && <Switch checked={v.active} onCheckedChange={() => toggleVolunteer(v.id)} aria-label="Active" />}</div>
            <div className="mt-3 flex flex-wrap gap-1">{v.skills.map((s) => <span key={s} className="rounded-md bg-muted px-2 py-0.5 text-xs">{s}</span>)}</div>
            <div className="mt-3 grid grid-cols-3 text-center text-xs"><div><div className="font-display text-lg font-semibold text-primary">{tasks.filter((t) => t.status !== "Completed").length}</div>Assigned</div><div><div className="font-display text-lg font-semibold text-primary">{v.completed + tasks.filter((t) => t.status === "Completed").length}</div>Completed</div><div><div className="flex items-center justify-center gap-0.5 font-display text-lg font-semibold text-primary">{v.rating.toFixed(1)}<Star className="h-3 w-3 text-warning" /></div>Rating</div></div>
            {(role === "ngo" || role === "admin") && v.active && <Select onValueChange={(id) => { assign(id, { volunteerId: v.id }, user?.name ?? role); toast.success(`${v.name} assigned to ${id}`); }}><SelectTrigger className="mt-4"><SelectValue placeholder="Assign to a case…" /></SelectTrigger><SelectContent>{open.map((r) => <SelectItem key={r.id} value={r.id}>{r.id} · {r.category} · {r.location}</SelectItem>)}</SelectContent></Select>}
            {role === "volunteer" && v.id === "V01" && <Button className="mt-4 w-full" variant="outline" onClick={() => toast("Availability updated")}>Update my availability</Button>}
          </div>); })}
      </div>
    </>
  );
}
