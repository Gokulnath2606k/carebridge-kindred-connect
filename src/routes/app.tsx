import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, LayoutDashboard, FilePlus2, Network, Building2, Bot, FolderKanban, Users, BarChart3, ShieldCheck, LogOut, Menu, X } from "lucide-react";
import { Logo, ago } from "@/components/cb";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore, login, logout, markAllRead } from "@/lib/store";
import { DEMO_NAMES } from "@/components/role-picker";
import type { Role } from "@/lib/data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app")({ component: AppLayout });

const NAV: { to: string; label: string; icon: typeof Bell; roles: Role[] }[] = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["beneficiary", "ngo", "volunteer", "admin"] },
  { to: "/app/request", label: "Request Assistance", icon: FilePlus2, roles: ["beneficiary", "admin"] },
  { to: "/app/matches", label: "AI Matching", icon: Network, roles: ["beneficiary", "ngo", "admin"] },
  { to: "/app/ngo", label: "NGO Dashboard", icon: Building2, roles: ["ngo", "admin"] },
  { to: "/app/agents", label: "AI Control Center", icon: Bot, roles: ["ngo", "admin"] },
  { to: "/app/cases", label: "Case Management", icon: FolderKanban, roles: ["ngo", "volunteer", "admin", "beneficiary"] },
  { to: "/app/volunteers", label: "Volunteers", icon: Users, roles: ["ngo", "volunteer", "admin"] },
  { to: "/app/analytics", label: "Impact Analytics", icon: BarChart3, roles: ["ngo", "admin", "volunteer", "beneficiary"] },
  { to: "/app/admin", label: "Admin", icon: ShieldCheck, roles: ["admin"] },
];

export function useRole(): Role { return useStore((s) => s.user?.role ?? "beneficiary"); }

function AppLayout() {
  const user = useStore((s) => s.user);
  const notes = useStore((s) => s.notifications);
  const role = user?.role ?? "beneficiary";
  const path = useRouterState({ select: (s) => s.location.pathname });
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => n.roles.includes(role));
  const unread = notes.filter((n) => !n.read).length;

  const side = (
    <nav className="flex flex-col gap-1">
      {items.map(({ to, label, icon: I }) => (
        <Link key={to} to={to} onClick={() => setOpen(false)}
          className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition", path === to ? "bg-sidebar-accent font-semibold text-sidebar-accent-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent/60")}>
          <I className={cn("h-4 w-4", path === to && "text-sidebar-primary")} />{label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-sidebar p-4 lg:flex">
        <Link to="/" className="mb-8 px-2"><Logo light /></Link>
        {side}
        <div className="mt-auto rounded-lg border border-sidebar-border p-3 text-xs text-sidebar-foreground">AI outputs in this demo are <b className="text-sidebar-accent-foreground">simulated</b> with transparent rules. Humans approve every assignment.</div>
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-sidebar p-4 lg:hidden"><div className="mb-6 flex justify-between"><Logo light /><button onClick={() => setOpen(false)} className="text-sidebar-foreground" aria-label="Close menu"><X /></button></div>{side}</div>}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/90 px-4 backdrop-blur md:px-8">
          <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></button>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden text-xs text-muted-foreground sm:inline">View as</span>
            <Select value={role} onValueChange={(r) => login(DEMO_NAMES[r as Role], `${r}@demo.example`, r as Role)}>
              <SelectTrigger className="h-9 w-36"><SelectValue /></SelectTrigger>
              <SelectContent>{(["beneficiary", "ngo", "volunteer", "admin"] as Role[]).map((r) => <SelectItem key={r} value={r} className="capitalize">{r === "ngo" ? "NGO" : r[0].toUpperCase() + r.slice(1)}</SelectItem>)}</SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild><Button variant="ghost" size="icon" className="relative" aria-label="Notifications"><Bell className="h-5 w-5" />{unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-critical px-1 text-[10px] font-bold text-destructive-foreground">{unread}</span>}</Button></PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b p-3"><span className="text-sm font-semibold">Notifications</span><button className="text-xs text-secondary" onClick={markAllRead}>Mark all read</button></div>
                <div className="max-h-80 overflow-auto">{notes.slice(0, 8).map((n) => <div key={n.id} className={cn("border-b p-3 text-sm last:border-0", !n.read && "bg-accent/50")}>{n.text}<div className="mt-1 text-xs text-muted-foreground">{ago(n.at)}</div></div>)}</div>
              </PopoverContent>
            </Popover>
            <div className="hidden text-right text-sm md:block"><div className="font-semibold text-primary">{user?.name ?? "Guest"}</div><div className="text-xs capitalize text-muted-foreground">{role}</div></div>
            {user ? <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => { logout(); nav({ to: "/" }); }}><LogOut className="h-4 w-4" /></Button>
              : <Button size="sm" asChild><Link to="/login">Sign in</Link></Button>}
          </div>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 md:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
