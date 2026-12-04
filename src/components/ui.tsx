"use client";

import clsx from "clsx";
import { BadgeCheck, Lock, Sparkles, Users } from "lucide-react";
import type { Access } from "@/lib/mock";
import { fmtUSD } from "@/lib/mock";

export function Brand({ small }: { small?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <svg
        viewBox="0 0 32 32"
        className={clsx(small ? "h-6 w-6" : "h-8 w-8")}
        fill="none"
        aria-hidden
      >
        <rect x="2" y="2" width="28" height="28" rx="9" fill="var(--brand)" />
        <path
          d="M10.5 9.5v13M10.5 16.5L19 9.5M14.2 14.3L21.5 22.5"
          stroke="var(--brand-fg)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21.5" cy="10.2" r="2" fill="var(--brand-fg)" />
      </svg>
      <div className="flex items-baseline gap-1.5">
        <span className={clsx("font-editorial font-bold tracking-tight", small ? "text-lg" : "text-[22px]")}>
          Kova
        </span>
        {!small && (
          <span className="hidden text-[11px] font-medium tracking-widest text-muted uppercase sm:inline">
            Press
          </span>
        )}
      </div>
    </div>
  );
}

export function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function GoogleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.43.34-2.09V7.07H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.07l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

export function Verified() {
  return <BadgeCheck size={15} className="shrink-0 text-brand" />;
}

export function AccessBadge({ access, price, overlay }: { access: Access; price?: number; overlay?: boolean }) {
  if (overlay) {
    if (access === "paid")
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          <Lock size={11} /> {fmtUSD(price ?? 0)}
        </span>
      );
    if (access === "subscribers")
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#0e746b]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          <Users size={11} /> 订阅专享
        </span>
      );
    if (access === "login")
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
          登录可读
        </span>
      );
    return null;
  }

  if (access === "paid")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-paid-soft px-2.5 py-0.5 text-xs font-semibold text-paid">
        <Lock size={11} /> 单篇 {fmtUSD(price ?? 0)}
      </span>
    );
  if (access === "subscribers")
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
        <Sparkles size={11} /> 订阅专享
      </span>
    );
  if (access === "login")
    return (
      <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-medium text-muted">
        登录可见
      </span>
    );
  return (
    <span className="rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-semibold text-ok">
      免费阅读
    </span>
  );
}

export function StatCard({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className="card-elevated rounded-2xl p-5">
      <div className="text-xs font-medium text-muted">{label}</div>
      <div className={clsx("font-editorial mt-2 text-2xl font-bold tabular-nums", accent && "text-earn")}>
        {value}
      </div>
      {sub && <div className="mt-1 text-xs text-muted">{sub}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-editorial text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}
