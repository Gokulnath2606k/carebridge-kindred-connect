import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Send, Bot, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel, SimTag, AGENT_ICONS, ago } from "@/components/cb";
import { AGENTS, answerQuery } from "@/lib/agents";
import { useStore, setState } from "@/lib/store";
import { seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/agents")({ head: () => seo("AI Agent Control Center", "Monitor the five collaborating agents and query demo data."), component: Agents });

const SUGGEST = ["Find all high-priority food assistance requests in Chennai Central.", "Which NGOs have available healthcare resources?", "Show cases waiting for more than 48 hours.", "Generate a summary of this month's humanitarian impact."];
const nameMap: Record<string, string> = { need: "Need Understanding", priority: "Priority Assessment", match: "NGO Matching", resource: "Resource Coordination", impact: "Follow-up & Impact" };

function Agents() {
  const runs = useStore((s) => s.agentRuns);
  const acts = useStore((s) => s.activities);
  const reqs = useStore((s) => s.requests);
  const [active, setActive] = useState(-1);
  const [chat, setChat] = useState<{ q: string; a: ReturnType<typeof answerQuery> }[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (active < 0 || active > 4) return;
    const t = setTimeout(() => {
      setState((s) => ({ agentRuns: { ...s.agentRuns, [AGENTS[active].key]: s.agentRuns[AGENTS[active].key] + 1 } }));
      setActive(active === 4 ? -2 : active + 1);
    }, 900);
    return () => clearTimeout(t);
  }, [active]);

  const ask = (text: string) => { if (!text.trim()) return; setChat((c) => [...c, { q: text, a: answerQuery(text, reqs) }]); setQ(""); };
  const status = (i: number) => active === -2 ? "Completed" : active === i ? "Processing" : active > i ? "Completed" : active === -1 ? "Active" : "Waiting";

  return (
    <>
      <PageHeader title="AI Agent Control Center" sub="Live view of the orchestrated multi-agent workflow."><SimTag /><Button onClick={() => setActive(0)} disabled={active >= 0}><Play />Run orchestration</Button></PageHeader>

      <Panel title="Orchestration workflow" className="mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {["Request", ...AGENTS.slice(0, 4).map((a) => a.name.replace(" Agent", "")), "Human NGO approval", "Delivery", "Follow-up & Impact"].map((s, i, arr) => {
            const agentIdx = i >= 1 && i <= 4 ? i - 1 : i === 7 ? 4 : -9;
            const on = agentIdx >= 0 && (active === agentIdx);
            const done = agentIdx >= 0 && (active > agentIdx || active === -2);
            return <div key={s} className="flex items-center gap-2"><span className={cn("rounded-full border px-3 py-1.5 font-medium", on && "agent-pulse border-secondary bg-accent text-accent-foreground", done && "border-secondary bg-secondary text-secondary-foreground", i === 5 && "border-dashed border-warning")}>{s}</span>{i < arr.length - 1 && <svg width="24" height="8"><line x1="0" y1="4" x2="24" y2="4" className={cn("stroke-border", (on || done) && "flow-line stroke-secondary")} strokeWidth="2" /></svg>}</div>;
          })}
        </div>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {AGENTS.map((a, i) => { const I = AGENT_ICONS[a.key]; const st = status(i); const last = acts.find((x) => x.agent === nameMap[a.key]); return (
          <div key={a.key} className={cn("rounded-xl border bg-card p-4 shadow-card", st === "Processing" && "border-secondary")}>
            <div className="flex items-center justify-between"><span className={cn("grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground", st === "Processing" && "agent-pulse bg-secondary")}><I className="h-5 w-5" /></span>
              <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", st === "Processing" ? "bg-warning/20" : st === "Completed" ? "bg-success/15 text-success" : st === "Waiting" ? "bg-muted text-muted-foreground" : "bg-accent text-accent-foreground")}>{st}</span></div>
            <div className="mt-3 font-semibold text-primary">{a.name}</div>
            <p className="mt-1 text-xs text-muted-foreground">{a.desc}</p>
            <dl className="mt-3 space-y-1 text-xs"><div className="flex justify-between"><dt className="text-muted-foreground">Tasks processed</dt><dd className="font-semibold">{runs[a.key].toLocaleString()}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">Last run</dt><dd>{last ? ago(last.at) : "—"}</dd></div></dl>
            <div className="mt-3 rounded-md bg-muted p-2 text-xs">{last?.text ?? "No output yet"}</div>
          </div>); })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Panel title="AI assistant" action={<SimTag />} className="lg:col-span-2">
          <div className="mb-3 flex flex-wrap gap-2">{SUGGEST.map((s) => <button key={s} onClick={() => ask(s)} className="rounded-full border px-3 py-1 text-xs hover:bg-muted">{s}</button>)}</div>
          <div className="max-h-96 space-y-4 overflow-auto">
            {chat.length === 0 && <div className="py-10 text-center text-sm text-muted-foreground"><Bot className="mx-auto mb-2 h-8 w-8 text-secondary" />Ask about requests, NGOs, delays or impact.</div>}
            {chat.map((c, i) => <div key={i} className="space-y-2"><div className="ml-auto w-fit max-w-[80%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">{c.q}</div>
              <div className="max-w-[90%] rounded-lg border bg-muted/50 p-3 text-sm"><div className="font-semibold text-primary">{c.a.title}</div>{c.a.lines.length ? <ul className="mt-2 space-y-1 font-mono text-xs">{c.a.lines.map((l) => <li key={l}>{l}</li>)}</ul> : <p className="mt-1 text-xs text-muted-foreground">No results in demo data.</p>}<p className="mt-2 text-[10px] uppercase tracking-wide text-muted-foreground">Rule-based answer over demo data</p></div></div>)}
          </div>
          <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Show critical shelter requests in Tambaram" /><Button type="submit" size="icon" aria-label="Ask"><Send className="h-4 w-4" /></Button></form>
        </Panel>
        <Panel title="Activity log"><div className="max-h-[480px] overflow-auto">{acts.slice(0, 20).map((a) => <div key={a.id} className="border-b py-2 text-xs last:border-0"><span className="font-semibold text-primary">{a.agent}</span> · {a.caseId}<div className="text-muted-foreground">{a.text} · {ago(a.at)}</div></div>)}</div></Panel>
      </div>
    </>
  );
}
