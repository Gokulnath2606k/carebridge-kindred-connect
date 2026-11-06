import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, Check, Loader2, Paperclip, ShieldCheck, AlertTriangle, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Panel, PriorityBadge, SimTag, AGENT_ICONS } from "@/components/cb";
import { AGENTS, understandNeed, assessPriority, matchNGOs, coordinate, type NeedResult, type PriorityResult, type Match, type ResourcePlan } from "@/lib/agents";
import { CATEGORIES, LOCATIONS, type Category } from "@/lib/data";
import { addRequest, getState } from "@/lib/store";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/request")({ head: () => seo("Request Assistance", "Describe your need and let AI agents find the right help."), component: RequestPage });

const DEMO = "My family has not received food for two days. We are currently staying near Chennai Central.";

interface Result { id: string; need: NeedResult; prio: PriorityResult; matches: Match[]; plan: ResourcePlan; dup?: string }

function RequestPage() {
  const [f, setF] = useState({ name: "", contact: "", category: "" as Category | "", description: "", location: "", family: "", dependents: "", urgency: "" });
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState<Result | null>(null);
  const set = (k: keyof typeof f) => (v: string) => setF((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    if (step < 0 || step >= 5) return;
    const t = setTimeout(() => setStep(step + 1), 850);
    return () => clearTimeout(t);
  }, [step]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Enter your name.";
    if (!/^[+\d\s-]{8,}$|^\S+@\S+\.\S+$/.test(f.contact)) er.contact = "Enter a phone number or email.";
    if (f.description.trim().length < 15) er.description = "Please describe your situation (15+ characters).";
    if (!consent) er.consent = "Consent is needed to share details with matched NGOs.";
    setErrs(er); if (Object.keys(er).length) return;
    const text = `${f.description} ${f.urgency}`;
    const need = understandNeed(text, f.category || undefined, f.location || undefined, f.family ? Number(f.family) : undefined);
    const cat = (f.category || need.category) as Category;
    const loc = f.location || need.location || "Chennai Central";
    const prio = assessPriority(text, need, Number(f.dependents) || 0);
    const matches = matchNGOs(cat, loc).slice(0, 3);
    const plan = coordinate(matchNGOs(cat, loc), loc);
    const reqs = getState().requests;
    const dupe = reqs.find((r) => r.phone === f.contact && r.category === cat && r.status !== "Completed");
    const id = `CB-${1040 + reqs.length + 1}`;
    addRequest({
      id, beneficiaryId: "ME", name: f.name, phone: f.contact, category: cat, description: f.description, location: loc,
      family: Number(f.family) || need.familySize || 1, dependents: Number(f.dependents) || 0, priority: prio.priority, status: "NGO Matched",
      ngoId: plan.ngo?.id, createdAt: new Date().toISOString(), aiNote: prio.reasons.join("; "), consent: true,
      timeline: [{ at: new Date().toISOString(), text: "Submitted", by: f.name }, { at: new Date().toISOString(), text: "AI Analyzed", by: "AI agents (simulated)" }, { at: new Date().toISOString(), text: "NGO Matched", by: "AI agents (simulated) — awaiting NGO approval" }],
      messages: [], flagged: dupe ? `Possible duplicate of ${dupe.id}` : undefined,
    });
    setResult({ id, need: { ...need, category: cat, location: loc }, prio, matches, plan, dup: dupe?.id });
    setStep(0);
  };

  const fillDemo = () => setF({ name: "Lakshmi Murugan", contact: "+91 98400 10000", category: "", description: DEMO, location: "", family: "5", dependents: "3", urgency: "" });
  const reset = () => { setResult(null); setStep(-1); setF({ name: "", contact: "", category: "", description: "", location: "", family: "", dependents: "", urgency: "" }); setConsent(false); setFile(null); };
  const E = ({ k }: { k: string }) => errs[k] ? <p className="text-xs text-critical">{errs[k]}</p> : null;

  if (result) return <Processing step={step} r={result} onReset={reset} />;

  return (
    <>
      <PageHeader title="Request assistance" sub="Write in your own words — Tamil, English or Hindi. Only verified organisations will see your details."><Button variant="outline" onClick={fillDemo}>Fill demo scenario</Button></PageHeader>
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
        <Panel className="space-y-4 lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="name">Full name</Label><Input id="name" value={f.name} onChange={(e) => set("name")(e.target.value)} /><E k="name" /></div>
            <div className="space-y-1.5"><Label htmlFor="contact">Phone or email</Label><Input id="contact" value={f.contact} onChange={(e) => set("contact")(e.target.value)} /><E k="contact" /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="desc">What's happening?</Label><Textarea id="desc" rows={5} value={f.description} onChange={(e) => set("description")(e.target.value)} placeholder="e.g. My family has not had food for two days…" /><E k="description" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label>Category (optional — AI can detect)</Label>
              <Select value={f.category} onValueChange={set("category")}><SelectTrigger><SelectValue placeholder="Let AI detect" /></SelectTrigger><SelectContent>{CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1.5"><Label>Current location</Label>
              <Select value={f.location} onValueChange={set("location")}><SelectTrigger><SelectValue placeholder="Select area" /></SelectTrigger><SelectContent>{LOCATIONS.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
            <div className="space-y-1.5"><Label htmlFor="fam">Family size</Label><Input id="fam" type="number" min={1} value={f.family} onChange={(e) => set("family")(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="dep">Dependents (children, elderly)</Label><Input id="dep" type="number" min={0} value={f.dependents} onChange={(e) => set("dependents")(e.target.value)} /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="urg">Anything urgent we should know?</Label><Input id="urg" value={f.urgency} onChange={(e) => set("urgency")(e.target.value)} placeholder="e.g. baby with fever, need help today" /></div>
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed p-4 text-sm text-muted-foreground hover:bg-muted/50"><Paperclip className="h-4 w-4" />{file ? file.name : "Attach a document or photo (optional)"}<input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
        </Panel>
        <div className="space-y-4">
          <Panel>
            <div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-secondary" /><div className="text-sm text-muted-foreground"><p className="font-semibold text-primary">Your data, your consent</p><p className="mt-1">We collect only what's needed. AI never rejects a request — a person reviews every case.</p></div></div>
            <label className="mt-4 flex items-start gap-2 text-sm"><Checkbox checked={consent} onCheckedChange={(v) => setConsent(!!v)} className="mt-0.5" />I consent to share these details with matched, verified NGOs.</label><E k="consent" />
          </Panel>
          <Button type="submit" size="lg" className="w-full"><Sparkles />Analyze My Request with AI</Button>
          <p className="text-center text-xs text-muted-foreground">Analysis uses a transparent, rule-based simulation in this demo.</p>
        </div>
      </form>
    </>
  );
}

function Processing({ step, r, onReset }: { step: number; r: Result; onReset: () => void }) {
  const outputs = [
    `Category: ${r.need.category} · Location: ${r.need.location} · Language: ${r.need.language}`,
    `${r.prio.priority} priority (score ${r.prio.score}) ${r.prio.escalate ? "→ human review" : ""}`,
    `Top match: ${r.matches[0].ngo.name} (${r.matches[0].score}%)`,
    r.plan.ngo ? `${r.plan.ngo.name} + ${r.plan.volunteer?.name ?? "volunteer TBD"}` : "No capacity — escalate",
    "Follow-up reminder scheduled in 24h",
  ];
  const done = step >= 5;
  return (
    <>
      <PageHeader title={done ? `Request ${r.id} analysed` : "Agents are working on your request…"} sub="Each agent explains what it found."><SimTag /></PageHeader>
      <div className="grid gap-3 md:grid-cols-5">
        {AGENTS.map((a, i) => { const I = AGENT_ICONS[a.key]; const st = i < step ? "done" : i === step ? "run" : "wait"; return (
          <div key={a.key} className={cn("rounded-xl border bg-card p-4 shadow-card transition", st === "run" && "border-secondary", st === "wait" && "opacity-50")}>
            <div className="flex items-center justify-between"><span className={cn("grid h-9 w-9 place-items-center rounded-lg", st === "done" ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground", st === "run" && "agent-pulse")}><I className="h-4 w-4" /></span>
              {st === "done" ? <Check className="h-4 w-4 text-success" /> : st === "run" ? <Loader2 className="h-4 w-4 animate-spin text-secondary" /> : null}</div>
            <div className="mt-3 text-sm font-semibold text-primary">{a.name}</div>
            <div className="mt-1 min-h-10 text-xs text-muted-foreground">{st === "done" ? outputs[i] : st === "run" ? "Processing…" : "Waiting"}</div>
          </div>); })}
      </div>
      {done && <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="What we understood">
          <dl className="space-y-2 text-sm">
            {[["Category", r.need.category], ["Location", r.need.location], ["Family size", r.need.familySize ?? "Needs confirmation"], ["Days without support", r.need.days ?? "—"], ["Detection confidence", `${Math.round(r.need.confidence * 100)}%`]].map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium text-primary">{v}</dd></div>)}
          </dl>
          {r.need.missing.length > 0 && <p className="mt-3 rounded-md bg-warning/15 p-2 text-xs">Missing: {r.need.missing.join(", ")}</p>}
        </Panel>
        <Panel title="Recommended priority">
          <PriorityBadge p={r.prio.priority} />
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{r.prio.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
          {r.prio.escalate && <p className="mt-3 flex gap-2 rounded-md bg-critical/10 p-2 text-xs text-critical"><AlertTriangle className="h-4 w-4 shrink-0" />Flagged for immediate human review.</p>}
          {r.dup && <p className="mt-2 rounded-md bg-muted p-2 text-xs">Possible duplicate of {r.dup} — an admin will check.</p>}
        </Panel>
        <Panel title="Suggested NGOs">
          {r.matches.map((m) => <div key={m.ngo.id} className="flex items-center justify-between border-b py-2 text-sm last:border-0"><span className="flex items-center gap-1 font-medium text-primary">{m.ngo.name}{m.ngo.verified && <BadgeCheck className="h-3.5 w-3.5 text-secondary" />}</span><span className="font-display font-semibold text-secondary">{m.score}%</span></div>)}
          <p className="mt-2 text-xs text-muted-foreground">Scores are recommendations, not guarantees of service.</p>
        </Panel>
        <Panel title="Next steps" className="lg:col-span-3">
          <ol className="grid gap-3 text-sm md:grid-cols-3">
            {r.plan.notes.map((n, i) => <li key={i} className="rounded-lg bg-muted p-3"><span className="font-semibold text-secondary">{i + 1}. </span>{n}</li>)}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2"><Button asChild><Link to="/app/matches" search={{ id: r.id }}>View all matches</Link></Button><Button variant="outline" asChild><Link to="/app/cases" search={{ id: r.id }}>Track this case</Link></Button><Button variant="ghost" onClick={onReset}>Submit another</Button></div>
        </Panel>
      </div>}
    </>
  );
}
