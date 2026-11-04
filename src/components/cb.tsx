import type { ReactNode } from "react";
import { Brain, Gauge, Handshake, Network, Activity, Sparkles, HeartHandshake } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Priority, Status } from "@/lib/data";

export function Logo({ light }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2 font-display text-lg font-semibold">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary text-secondary-foreground"><HeartHandshake className="h-4.5 w-4.5" /></span>
      <span className={light ? "text-primary-foreground" : "text-primary"}>CareBridge<span className="text-secondary"> AI</span></span>
    </span>
  );
}

const prioCls: Record<Priority, string> = {
  Critical: "bg-critical/12 text-critical ring-critical/25",
  High: "bg-warning/15 text-foreground ring-warning/40",
  Medium: "bg-sky/12 text-primary ring-sky/30",
  Low: "bg-muted text-muted-foreground ring-border",
};
export function PriorityBadge({ p }: { p: Priority }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1", prioCls[p])}><span className="h-1.5 w-1.5 rounded-full bg-current" />{p}</span>;
}
const statusCls: Record<Status, string> = {
  Submitted: "bg-muted text-muted-foreground",
  "AI Analyzed": "bg-sky/12 text-primary",
  "NGO Matched": "bg-accent text-accent-foreground",
  Accepted: "bg-secondary/15 text-accent-foreground",
  "Assistance In Progress": "bg-warning/15 text-foreground",
  Completed: "bg-success/12 text-success",
};
export function StatusBadge({ s }: { s: Status }) {
  return <span className={cn("inline-flex rounded-md px-2 py-0.5 text-xs font-medium", statusCls[s])}>{s}</span>;
}

export function SimTag({ className }: { className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full border border-dashed border-secondary/60 bg-accent px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground", className)}><Sparkles className="h-3 w-3" />Simulated AI</span>;
}

export function Kpi({ label, value, hint, icon, tone = "default" }: { label: string; value: ReactNode; hint?: string; icon?: ReactNode; tone?: "default" | "critical" | "success" | "warning" }) {
  const toneCls = { default: "text-primary bg-accent", critical: "text-critical bg-critical/10", success: "text-success bg-success/10", warning: "text-foreground bg-warning/15" }[tone];
  return (
    <div className="rounded-xl border bg-card p-4 shadow-card">
      <div className="flex items-center justify-between text-sm text-muted-foreground">{label}{icon && <span className={cn("grid h-8 w-8 place-items-center rounded-lg", toneCls)}>{icon}</span>}</div>
      <div className="mt-2 font-display text-2xl font-semibold text-primary">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function PageHeader({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-semibold text-primary md:text-3xl">{title}</h1>{sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border bg-card p-5 shadow-card", className)}>
      {title && <div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-base font-semibold text-primary">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

export const AGENT_ICONS = { need: Brain, priority: Gauge, match: Network, resource: Handshake, impact: Activity };

export function ago(iso: string) {
  const m = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60); if (h < 48) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}
