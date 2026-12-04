"use client";

import Link from "next/link";
import clsx from "clsx";
import { useState } from "react";
import { Award, Building2, CreditCard, Info, PenLine, ShieldCheck } from "lucide-react";
import { items } from "@/lib/mock";
import { useDemo } from "@/components/demo-context";
import { AccessBadge, PageHeader, StatCard } from "@/components/ui";

const mine = items.filter((i) => i.kind === "post").slice(0, 5);

export default function Me() {
  const { loggedIn, openLogin, toast } = useDemo();
  const [filter, setFilter] = useState<"all" | "paid" | "free">("all");
  const [bound, setBound] = useState(false);

  if (!loggedIn)
    return (
      <main className="mx-auto max-w-[960px]">
        <PageHeader title="我的中心" subtitle="管理已购内容、发布的作品、收益账本与收款账户" />
        <div className="card-elevated rounded-3xl p-14 text-center">
          <h2 className="font-editorial text-2xl font-bold">登录后查看收益与已购内容</h2>
          <p className="mt-1.5 text-sm text-muted">所有创作者收入、分佣明细、贡献等级与银行卡提现都在这里管理。</p>
          <button
            onClick={openLogin}
            className="mt-6 rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            使用 X 登录
          </button>
        </div>
      </main>
    );

  const list = mine.filter((i) =>
    filter === "all"
      ? true
      : filter === "paid"
        ? i.access === "paid" || i.access === "subscribers"
        : i.access === "free" || i.access === "login",
  );

  return (
    <main className="mx-auto max-w-[1040px] space-y-6">
      <PageHeader title="我的中心" subtitle="创作者收益账本、贡献声望等级与内容资产管理" />

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section className="card-elevated rounded-3xl bg-gradient-to-br from-brand-soft/60 via-surface to-surface p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <img src="/av/4.jpg" alt="" className="h-12 w-12 rounded-2xl object-cover" />
              <div>
                <div className="font-semibold">Linus Zhou</div>
                <div className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-earn-soft px-2.5 py-0.5 text-xs font-semibold text-earn">
                  <Award size={12} /> 贡献等级 Lv.4 · 抽成优惠至 12%
                </div>
              </div>
            </div>
            <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">USD 账本</span>
          </div>

          <div className="font-editorial mt-6 text-4xl font-bold tabular-nums">$4,218.60</div>
          <div className="mt-1 text-xs text-muted">累计净收入 · 本月 +$612.40（含专栏订阅、单篇付费与一级分佣）</div>

          <div className="mt-6 h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-brand to-ok" />
          </div>
          <div className="mt-2.5 flex flex-wrap justify-between gap-2 text-xs">
            <span className="font-medium text-paid">冻结中 $186.20</span>
            <span className="font-semibold text-ok">可提现 $642.80</span>
            <span className="text-muted">已提现 $3,389.60</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            按净额分账（扣支付通道费后），收入冻结 7 天覆盖退款与拒付期，满 $20 可发起提现。
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              disabled={!bound}
              onClick={() => toast("已提交提现申请 $642.80，预计 2–3 个工作日到账")}
              className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              申请提现 $642.80
            </button>
            {!bound && <span className="text-xs font-medium text-earn">请先在右侧完成收款账户绑定</span>}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-4">
          <StatCard label="付费订阅者" value="386" sub="本月 +42" />
          <StatCard label="付费转化率" value="4.1%" sub="访问 → 购买" />
          <StatCard label="分享点击" value="6,689" />
          <StatCard label="作品成交" value="1,027" />

          <section className="card-elevated col-span-2 rounded-2xl p-5">
            <div className="flex items-center justify-between">
              <div className="text-xs font-semibold text-muted">收款与提现通道</div>
              <ShieldCheck size={15} className="text-brand" />
            </div>
            {bound ? (
              <div className="mt-3 flex items-center gap-2 text-sm font-medium">
                <Building2 size={16} className="text-ok" /> Stripe Connect · Chase ••••6721
                <span className="ml-auto rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-semibold text-ok">已认证</span>
              </div>
            ) : (
              <>
                <div className="mt-1.5 text-sm font-medium text-earn">尚未绑定收款账户，暂时无法提现</div>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      setBound(true);
                      toast("已完成 Stripe Connect 实名与收款账户绑定（演示）");
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#635bff] py-2.5 text-xs font-semibold text-white hover:opacity-95"
                  >
                    <CreditCard size={14} /> 绑定 Stripe
                  </button>
                  <button
                    onClick={() => {
                      setBound(true);
                      toast("已绑定 Payoneer 派安盈收款账户（演示）");
                    }}
                    className="rounded-xl border border-line bg-surface py-2.5 text-xs font-semibold hover:bg-surface-2"
                  >
                    Payoneer 绑定
                  </button>
                </div>
                <p className="mt-2.5 flex items-start gap-1 text-[11px] leading-relaxed text-muted">
                  <Info size={12} className="mt-0.5 shrink-0" /> 身份认证与税务表在 Stripe / Payoneer 托管页面完成，平台不保存敏感证件
                </p>
              </>
            )}
          </section>
        </div>
      </div>

      <section className="card-elevated overflow-hidden rounded-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
          <h3 className="text-sm font-bold">我发布的作品</h3>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-line bg-bg p-0.5 text-xs">
              {(["all", "paid", "free"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={clsx(
                    "rounded-full px-3 py-1 transition",
                    filter === f ? "bg-text font-semibold text-bg" : "text-muted hover:text-text",
                  )}
                >
                  {{ all: "全部", paid: "付费", free: "免费" }[f]}
                </button>
              ))}
            </div>
            <Link
              href="/write"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-brand-fg hover:bg-brand-hover"
            >
              <PenLine size={13} /> 写新文章
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-2/60 text-left text-xs text-muted">
              <tr>
                <th className="px-6 py-3 font-medium">标题</th>
                <th className="font-medium">权限/定价</th>
                <th className="font-medium">阅读</th>
                <th className="font-medium">成交单数</th>
                <th className="pr-6 font-medium">净收入</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p, i) => (
                <tr key={p.id} className="border-t border-line">
                  <td className="max-w-[340px] truncate px-6 py-3.5 font-medium">
                    <Link href={`/p/${p.id}`} className="hover:text-brand">
                      {p.title}
                    </Link>
                  </td>
                  <td>
                    <AccessBadge access={p.access} price={p.price} />
                  </td>
                  <td className="tabular-nums text-muted">{p.views.toLocaleString()}</td>
                  <td className="tabular-nums">{p.access === "paid" ? [214, 88, 31, 0, 12][i] : "—"}</td>
                  <td className="pr-6 font-semibold tabular-nums text-ok">
                    {p.access === "paid" ? `$${([214, 88, 31, 0, 12][i] * (p.price ?? 0) * 0.8).toFixed(2)}` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card-elevated rounded-3xl p-6">
        <h3 className="mb-4 text-sm font-bold">已购与解锁内容</h3>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {items
            .filter((i) => i.access === "paid")
            .slice(1, 3)
            .map((p) => (
              <Link
                key={p.id}
                href={`/p/${p.id}`}
                className="flex items-center gap-3.5 rounded-2xl border border-line bg-bg/50 p-3 transition hover:border-brand/40"
              >
                <img src={p.cover} alt="" className="h-16 w-16 rounded-xl object-cover" />
                <div className="min-w-0">
                  <div className="font-editorial line-clamp-2 text-sm font-bold leading-snug">{p.title}</div>
                  <div className="mt-1 text-xs font-medium text-ok">已永久解锁</div>
                </div>
              </Link>
            ))}
        </div>
      </section>
    </main>
  );
}
