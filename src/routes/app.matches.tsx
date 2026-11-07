import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BadgeCheck, MapPin, Phone, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { PageHeader, SimTag } from "@/components/cb";
import { matchNGOs } from "@/lib/agents";
import { CATEGORIES, LOCATIONS, type Category, type NGO } from "@/lib/data";
import { useStore, sendMessage } from "@/lib/store";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/app/matches")({
  validateSearch: (s: Record<string, unknown>): { id?: string } => ({ id: typeof s.id === "string" ? s.id : undefined }),
  head: () => seo("AI Matching Results", "NGO recommendations ranked by service, area and capacity."),
  component: Matches,
});

function Matches() {
  const { id } = Route.useSearch();
  const req = useStore((s) => s.requests.find((r) => r.id === id) ?? s.requests[0]);
  const [cat, setCat] = useState<Category>(req.category);
  const [loc, setLoc] = useState(req.location);
  const [sort, setSort] = useState("score");
  const [availOnly, setAvailOnly] = useState(false);
  const [q, setQ] = useState("");
  const [profile, setProfile] = useState<NGO | null>(null);
  const list = useMemo(() => {
    let m = matchNGOs(cat, loc).filter((x) => x.ngo.name.toLowerCase().includes(q.toLowerCase()));
    if (availOnly) m = m.filter((x) => x.ngo.available > 0);
    if (sort === "distance") m = [...m].sort((a, b) => a.distance - b.distance);
    if (sort === "rating") m = [...m].sort((a, b) => b.ngo.rating - a.ngo.rating);
    return m;
  }, [cat, loc, sort, availOnly, q]);
  return (
    <>
      <PageHeader title="AI matching results" sub={`For ${req.id}: ${req.category} near ${req.location}`}><SimTag /></PageHeader>
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-3 shadow-card">
        <Input placeholder="Search NGOs" value={q} onChange={(e) => setQ(e.target.value)} className="w-48" />
        <Select value={cat} onValueChange={(v) => setCat(v as Category)}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
        <Select value={loc} onValueChange={setLoc}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent>{LOCATIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
        <Select value={sort} onValueChange={setSort}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="score">Best match</SelectItem><SelectItem value="distance">Nearest</SelectItem><SelectItem value="rating">Top rated</SelectItem></SelectContent></Select>
        <label className="ml-auto flex items-center gap-2 text-sm"><Switch checked={availOnly} onCheckedChange={setAvailOnly} />Available now</label>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map(({ ngo, score, distance, reasons }) => (
          <div key={ngo.id} className="flex flex-col rounded-xl border bg-card p-5 shadow-card">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-primary font-display font-semibold text-primary-foreground">{ngo.short}</span>
              <div className="min-w-0 flex-1"><div className="flex items-center gap-1 font-semibold text-primary">{ngo.name}{ngo.verified ? <BadgeCheck className="h-4 w-4 text-secondary" /> : <span className="text-xs text-warning">Unverified</span>}</div><div className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{ngo.base} · {distance} km</div></div>
              <div className="text-right"><div className="font-display text-2xl font-semibold text-secondary">{score}%</div><div className="text-[10px] uppercase text-muted-foreground">match</div></div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">{ngo.services.map((s) => <span key={s} className="rounded-md bg-muted px-2 py-0.5 text-xs">{s}</span>)}</div>
            <div className="mt-3 h-1.5 rounded-full bg-muted"><div className="h-full rounded-full bg-secondary" style={{ width: `${score}%` }} /></div>
            <ul className="mt-3 flex-1 space-y-1 text-xs text-muted-foreground">{reasons.map((r) => <li key={r}>• {r}</li>)}</ul>
            <div className={`mt-3 text-xs font-medium ${ngo.available ? "text-success" : "text-critical"}`}>{ngo.available ? `Available · ~${ngo.responseHrs}h response` : "At capacity"}</div>
            <div className="mt-4 flex gap-2"><Button size="sm" variant="outline" className="flex-1" onClick={() => setProfile(ngo)}>View profile</Button>
              <Button size="sm" className="flex-1" onClick={() => { sendMessage(req.id, req.name, `Requesting help from ${ngo.name}.`); toast.success(`Contact request sent to ${ngo.name}`); }}>Contact NGO</Button></div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">Match scores are illustrative recommendations, not guarantees of service availability.</p>
      <Dialog open={!!profile} onOpenChange={(o) => !o && setProfile(null)}>
        <DialogContent>{profile && <><DialogHeader><DialogTitle>{profile.name}</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">{profile.about}</p>
          <div className="space-y-1 text-sm"><div className="flex items-center gap-2"><Phone className="h-4 w-4" />{profile.phone}</div><div className="flex items-center gap-2"><Mail className="h-4 w-4" />{profile.email}</div><div>Serves: {profile.areas.join(", ")}</div><div>Rating: {profile.rating} · Capacity {profile.available}/{profile.capacity}</div></div>
          <div className="text-sm"><b>Resources</b>{profile.resources.map((r) => <div key={r.name}>{r.name}: {r.qty} {r.unit}</div>)}</div></>}
        </DialogContent>
      </Dialog>
    </>
  );
}
