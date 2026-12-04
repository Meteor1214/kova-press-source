"use client";

import { Inbox } from "lucide-react";
import { items } from "@/lib/mock";
import { FeedCard } from "@/components/feed-card";
import { RightRail } from "@/components/right-rail";
import { useDemo } from "@/components/demo-context";
import { PageHeader } from "@/components/ui";

export default function Subscriptions() {
  const { loggedIn, openLogin } = useDemo();
  const list = items.filter((i) => ["linusbuild", "promptlab", "noraarchive", "slowmiles"].includes(i.author));

  return (
    <main>
      <PageHeader title="我的订阅" subtitle="按时间线阅读你已关注的专栏与付费订阅更新" />
      {loggedIn ? (
        <div className="flex items-start gap-8">
          <div className="min-w-0 flex-1">
            {list.map((it) => (
              <FeedCard key={it.id} item={it} />
            ))}
          </div>
          <RightRail />
        </div>
      ) : (
        <div className="card-elevated mx-auto max-w-xl rounded-3xl px-6 py-20 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
            <Inbox size={22} />
          </div>
          <h2 className="font-editorial mt-4 text-2xl font-bold">登录后查看你的订阅收件箱</h2>
          <p className="mt-2 text-sm text-muted">你订阅的独立专栏、专享长文与视觉笔记都会按时间聚合在这里。</p>
          <button
            onClick={openLogin}
            className="mt-6 rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            使用 X 登录
          </button>
        </div>
      )}
    </main>
  );
}
