import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Utensils, Home, Stethoscope, GraduationCap, Wallet, Siren, Quote, ShieldCheck, Mail, Phone, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, SimTag, AGENT_ICONS } from "@/components/cb";
import { AGENTS } from "@/lib/agents";
import { NGOS } from "@/lib/data";
import hero from "@/assets/hero-volunteers.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CareBridge AI — Every Need Deserves the Right Help" },
      { name: "description", content: "Agentic AI that connects people in need with verified NGOs, volunteers and community services in Chennai." },
      { property: "og:title", content: "CareBridge AI — Every Need Deserves the Right Help" },
      { property: "og:description", content: "Multi-agent AI matching people in need with verified NGOs and volunteers." },
    ],
  }),
  component: Landing,
});

const cats = [
  { icon: Utensils, name: "Food", d: "Meals, rations, community kitchens" },
  { icon: Home, name: "Shelter", d: "Temporary stay and rehabilitation" },
  { icon: Stethoscope, name: "Healthcare", d: "Clinics, medicines, health camps" },
  { icon: GraduationCap, name: "Education", d: "Fees, books, tutoring" },
  { icon: Wallet, name: "Financial Support", d: "Emergency grants, livelihoods" },
  { icon: Siren, name: "Emergency", d: "Floods, fires, urgent crises" },
];

function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5">
          <Link to="/"><Logo /></Link>
          <nav className="hidden gap-7 text-sm text-muted-foreground md:flex">
            <a href="#how" className="hover:text-primary">How it works</a>
            <a href="#agents" className="hover:text-primary">AI agents</a>
            <a href="#ngos" className="hover:text-primary">NGOs</a>
            <a href="#stories" className="hover:text-primary">Stories</a>
          </nav>
          <div className="flex gap-2">
            <Button variant="ghost" asChild><Link to="/login">Sign in</Link></Button>
            <Button asChild><Link to="/register">Get started</Link></Button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="hero-grid absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 px-3 py-1 text-xs text-primary-foreground/80"><ShieldCheck className="h-3.5 w-3.5 text-secondary" />Humans decide. AI assists.</span>
            <h1 className="mt-6 text-4xl font-semibold leading-[1.05] md:text-6xl">Every Need Deserves the <span className="text-secondary">Right Help.</span></h1>
            <p className="mt-6 max-w-xl text-lg text-primary-foreground/75">CareBridge AI uses five collaborating agents to understand requests, flag urgency, and match people with verified NGOs and volunteers — with a human approving every assignment.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" variant="secondary" asChild><Link to="/app/request">Request Assistance <ArrowRight /></Link></Button>
              <Button size="lg" variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" asChild><Link to="/register">Join as an NGO</Link></Button>
            </div>
          </div>
          <div className="relative">
            <img src={hero} alt="Volunteers handing food packets to a family" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-lift" width={1280} height={960} />
            <div className="absolute -bottom-6 -left-4 rounded-xl bg-card p-4 text-card-foreground shadow-lift md:-left-8">
              <div className="text-xs text-muted-foreground">Request CB-1061 · Chennai Central</div>
              <div className="mt-1 font-display font-semibold text-primary">Matched to Annam Food Network · 94%</div>
              <SimTag className="mt-2" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto -mt-px max-w-7xl px-5 py-14">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {[["12,480", "People supported"], ["3,214", "Requests resolved"], ["48", "Verified NGO partners"], ["4.2 hrs", "Avg. first response"]].map(([v, l]) => (
            <div key={l}><div className="font-display text-3xl font-semibold text-primary md:text-4xl">{v}</div><div className="mt-1 text-sm text-muted-foreground">{l}</div></div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Illustrative demo figures.</p>
      </section>

      <section id="how" className="border-y bg-card">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <h2 className="text-3xl font-semibold text-primary">How CareBridge AI works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {["Describe your need in your own words — any language.", "AI agents structure the request and suggest urgency.", "Verified NGOs are ranked with clear reasons.", "An NGO approves, a volunteer delivers, you get updates."].map((t, i) => (
              <div key={i} className="rounded-xl border p-5"><div className="font-display text-sm font-semibold text-secondary">0{i + 1}</div><p className="mt-3 text-foreground">{t}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section id="agents" className="mx-auto max-w-7xl px-5 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><h2 className="text-3xl font-semibold text-primary">Five agents, one orchestrated workflow</h2><p className="mt-2 max-w-2xl text-muted-foreground">Each agent does one job well and explains its reasoning. Critical cases always go to a human reviewer.</p></div>
          <Button variant="outline" asChild><Link to="/app/agents">Open AI Control Center</Link></Button>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-5">
          {AGENTS.map((a, i) => { const I = AGENT_ICONS[a.key]; return (
            <div key={a.key} className="relative rounded-xl border bg-card p-5 shadow-card">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground"><I className="h-5 w-5" /></span>
              <div className="mt-4 text-xs font-semibold text-secondary">Agent {i + 1}</div>
              <div className="mt-1 font-display font-semibold text-primary">{a.name}</div>
              <p className="mt-2 text-sm text-muted-foreground">{a.desc}</p>
            </div>); })}
        </div>
      </section>

      <section className="bg-muted/60">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <h2 className="text-3xl font-semibold text-primary">Assistance categories</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cats.map(({ icon: I, name, d }) => (
              <div key={name} className="flex gap-4 rounded-xl border bg-card p-5"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground"><I className="h-5 w-5" /></span><div><div className="font-semibold text-primary">{name}</div><div className="text-sm text-muted-foreground">{d}</div></div></div>
            ))}
          </div>
        </div>
      </section>

      <section id="ngos" className="mx-auto max-w-7xl px-5 py-20">
        <h2 className="text-3xl font-semibold text-primary">Featured partner organisations</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NGOS.filter((n) => n.verified).slice(0, 6).map((n) => (
            <div key={n.id} className="rounded-xl border bg-card p-5 shadow-card">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-lg bg-primary font-display text-sm font-semibold text-primary-foreground">{n.short}</span><div><div className="flex items-center gap-1 font-semibold text-primary">{n.name}<BadgeCheck className="h-4 w-4 text-secondary" /></div><div className="text-xs text-muted-foreground">{n.base}</div></div></div>
              <p className="mt-3 text-sm text-muted-foreground">{n.about}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="stories" className="border-t bg-card">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-20 md:grid-cols-3">
          {[["Within four hours a volunteer brought rations to our room near Central station. I just typed what was happening.", "Lakshmi M., Chennai Central"], ["The priority flags help our small team see which families need us today, not next week.", "Coordinator, Annam Food Network"], ["I get tasks near my home that match my driving skills. It feels organised and safe.", "Arjun V., volunteer"]].map(([q, a]) => (
            <figure key={a} className="rounded-xl border p-6"><Quote className="h-6 w-6 text-secondary" /><blockquote className="mt-3 text-foreground">{q}</blockquote><figcaption className="mt-4 text-sm text-muted-foreground">{a}</figcaption></figure>
          ))}
        </div>
      </section>

      <footer className="bg-primary text-primary-foreground/75">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-3">
          <div><Logo light /><p className="mt-3 text-sm">Connecting people in need with the right help through agentic AI.</p></div>
          <div className="space-y-2 text-sm"><div className="flex items-center gap-2"><Mail className="h-4 w-4" />hello@carebridge.example</div><div className="flex items-center gap-2"><Phone className="h-4 w-4" />+91 44 4000 1000</div><div className="flex items-center gap-2"><MapPin className="h-4 w-4" />Chennai, Tamil Nadu</div></div>
          <div className="flex flex-col gap-2 text-sm"><Link to="/app/request" className="hover:text-primary-foreground">Request assistance</Link><Link to="/register" className="hover:text-primary-foreground">Register an NGO</Link><Link to="/app/analytics" className="hover:text-primary-foreground">Impact dashboard</Link></div>
        </div>
      </footer>
    </div>
  );
}
