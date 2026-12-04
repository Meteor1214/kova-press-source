"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { getCreator } from "@/lib/mock";
import { Verified } from "./ui";
import { useSubscribe } from "./modals";

export function AuthorHover({ handle, children }: { handle: string; children: React.ReactNode }) {
  const c = getCreator(handle);
  const [open, setOpen] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { openSubscribe } = useSubscribe();

  const enter = () => {
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setOpen(true), 280);
  };
  const leave = () => {
    if (t.current) clearTimeout(t.current);
    t.current = setTimeout(() => setOpen(false), 180);
  };

  return (
    <span className="relative inline-block" onMouseEnter={enter} onMouseLeave={leave}>
      {children}
      {open && (
        <div className="float-elevated absolute left-0 top-full z-50 mt-2 w-[310px] rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand">
                {c.field}
              </span>
              <Link href={`/u/${c.handle}`} className="font-editorial mt-1.5 flex items-center gap-1 text-lg font-bold hover:underline">
                {c.name} {c.verified && <Verified />}
              </Link>
              <div className="text-xs text-muted">@{c.handle} · {c.subscribers} 订阅者</div>
            </div>
            <img src={c.avatar} alt="" className="h-12 w-12 rounded-2xl object-cover ring-2 ring-line" />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-muted">{c.bio}</p>
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-surface-2/80 p-2.5">
            <img src={c.pubAvatar} alt="" className="h-9 w-9 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold">{c.publication}</div>
              <div className="text-[11px] text-muted">${c.monthly}/月 · 年付省 {Math.round((1 - c.yearly / (c.monthly * 12)) * 100)}%</div>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={() => openSubscribe(c.handle)}
              className="rounded-xl bg-brand py-2 text-xs font-semibold text-brand-fg hover:bg-brand-hover"
            >
              订阅专栏
            </button>
            <Link
              href={`/u/${c.handle}`}
              className="rounded-xl border border-line py-2 text-center text-xs font-semibold hover:bg-surface-2"
            >
              访问主页
            </Link>
          </div>
        </div>
      )}
    </span>
  );
}
