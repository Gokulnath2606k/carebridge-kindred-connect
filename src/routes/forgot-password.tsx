import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthShell } from "@/components/auth-shell";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — CareBridge AI" }, { name: "description", content: "Reset your CareBridge AI password." }, { property: "og:title", content: "Reset password — CareBridge AI" }, { property: "og:description", content: "Reset your password." }] }),
  component: () => {
    const [email, setEmail] = useState(""); const [sent, setSent] = useState(false); const [err, setErr] = useState("");
    return (
      <AuthShell title="Reset your password" sub="We'll email you a reset link (simulated in this demo).">
        {sent ? <div className="rounded-lg border bg-accent p-4 text-sm text-accent-foreground">If an account exists for {email}, a reset link is on its way.</div> :
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return setErr("Enter a valid email."); setSent(true); }}>
            <div className="space-y-1.5"><Label htmlFor="e">Email</Label><Input id="e" value={email} onChange={(e) => setEmail(e.target.value)} />{err && <p className="text-xs text-critical">{err}</p>}</div>
            <Button className="w-full" type="submit">Send reset link</Button>
          </form>}
        <p className="mt-6 text-center text-sm"><Link to="/login" className="text-secondary hover:underline">Back to sign in</Link></p>
      </AuthShell>
    );
  },
});
