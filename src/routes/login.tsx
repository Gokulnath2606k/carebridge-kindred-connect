import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth-shell";
import { RolePicker, DEMO_NAMES } from "@/components/role-picker";
import { login } from "@/lib/store";
import type { Role } from "@/lib/data";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — CareBridge AI" }, { name: "description", content: "Sign in to CareBridge AI." }, { property: "og:title", content: "Sign in — CareBridge AI" }, { property: "og:description", content: "Access your CareBridge AI dashboard." }] }),
  component: LoginPage,
});

function LoginPage() {
  const nav = useNavigate();
  const [role, setRole] = useState<Role>("ngo");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email address.");
    if (pw.length < 6) return setErr("Password must be at least 6 characters.");
    login(DEMO_NAMES[role], email, role); toast.success(`Signed in as ${DEMO_NAMES[role]}`);
    nav({ to: "/app/dashboard" });
  };
  const demo = () => { login(DEMO_NAMES[role], `${role}@demo.example`, role); nav({ to: "/app/dashboard" }); };
  return (
    <AuthShell title="Welcome back" sub="Sign in to continue. This is a demo — any valid email works.">
      <form onSubmit={submit} className="space-y-4">
        <RolePicker value={role} onChange={setRole} />
        <div className="space-y-1.5"><Label htmlFor="email">Email</Label><Input id="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.org" /></div>
        <div className="space-y-1.5"><div className="flex justify-between"><Label htmlFor="pw">Password</Label><Link to="/forgot-password" className="text-xs text-secondary hover:underline">Forgot password?</Link></div><Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        {err && <p className="text-sm text-critical">{err}</p>}
        <Button className="w-full" type="submit">Sign in</Button>
        <Button className="w-full" variant="outline" type="button" onClick={demo}>Continue with demo account</Button>
        <p className="text-center text-sm text-muted-foreground">New here? <Link to="/register" className="font-medium text-secondary hover:underline">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}
