import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/cb";

export function AuthShell({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="hero-grid absolute inset-0" />
        <Link to="/" className="relative"><Logo light /></Link>
        <div className="relative">
          <h2 className="text-4xl font-semibold leading-tight">Help that finds people,<br /><span className="text-secondary">not the other way round.</span></h2>
          <p className="mt-4 max-w-md text-primary-foreground/70">AI suggests. Verified humans decide. Every request is handled with consent and care.</p>
        </div>
        <p className="relative text-xs text-primary-foreground/50">Demo environment · fictional data</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden"><Logo /></Link>
          <h1 className="mt-6 text-3xl font-semibold text-primary">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{sub}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
