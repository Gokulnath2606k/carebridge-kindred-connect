import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthShell } from "@/components/auth-shell";
import { RolePicker } from "@/components/role-picker";
import { login } from "@/lib/store";
import type { Role } from "@/lib/data";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — CareBridge AI" }, { name: "description", content: "Register as a beneficiary, NGO, volunteer or admin." }, { property: "og:title", content: "Join CareBridge AI" }, { property: "og:description", content: "Register as a beneficiary, NGO or volunteer." }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const nav = useNavigate();
  const [role, setRole] = useState<Role>("beneficiary");
  const [f, setF] = useState({ name: "", email: "", pw: "", org: "", reg: "" });
  const [consent, setConsent] = useState(false);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = "Enter a valid email.";
    if (f.pw.length < 8) er.pw = "Use at least 8 characters.";
    if (role === "ngo" && !f.org) er.org = "Organisation name is required.";
    if (role === "ngo" && !/^[A-Z0-9/-]{6,}$/i.test(f.reg)) er.reg = "Enter a valid registration number.";
    if (!consent) er.consent = "Please accept to continue.";
    setErrs(er); if (Object.keys(er).length) return;
    login(role === "ngo" ? f.org : f.name, f.email, role);
    toast.success(role === "ngo" ? "NGO registered — verification pending admin review." : "Account created");
    nav({ to: "/app/dashboard" });
  };
  const E = ({ k }: { k: string }) => errs[k] ? <p className="text-xs text-critical">{errs[k]}</p> : null;
  return (
    <AuthShell title="Create your account" sub="Choose how you'll use CareBridge AI.">
      <form onSubmit={submit} className="space-y-4">
        <RolePicker value={role} onChange={setRole} />
        <div className="space-y-1.5"><Label htmlFor="n">Full name</Label><Input id="n" value={f.name} onChange={set("name")} /><E k="name" /></div>
        {role === "ngo" && <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5"><Label htmlFor="o">Organisation</Label><Input id="o" value={f.org} onChange={set("org")} /><E k="org" /></div>
          <div className="space-y-1.5"><Label htmlFor="r">Registration no.</Label><Input id="r" value={f.reg} onChange={set("reg")} placeholder="TN/2019/0042" /><E k="reg" /></div>
        </div>}
        <div className="space-y-1.5"><Label htmlFor="e">Email</Label><Input id="e" value={f.email} onChange={set("email")} /><E k="email" /></div>
        <div className="space-y-1.5"><Label htmlFor="p">Password</Label><Input id="p" type="password" value={f.pw} onChange={set("pw")} /><E k="pw" /></div>
        <label className="flex items-start gap-2 text-sm text-muted-foreground"><Checkbox checked={consent} onCheckedChange={(v) => setConsent(!!v)} className="mt-0.5" />I agree my details are shared only with verified organisations handling my case.</label><E k="consent" />
        <Button className="w-full" type="submit">Create account</Button>
        <p className="text-center text-sm text-muted-foreground">Have an account? <Link to="/login" className="font-medium text-secondary hover:underline">Sign in</Link></p>
      </form>
    </AuthShell>
  );
}
