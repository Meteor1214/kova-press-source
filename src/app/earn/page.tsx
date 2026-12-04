"use client";

import Link from "next/link";
import { Copy, Link2, MousePointerClick, ShoppingBag, TrendingUp, Wallet } from "lucide-react";
import { useDemo } from "@/components/demo-context";
import { PageHeader, StatCard } from "@/components/ui";

const rows = [
  { t: "11-28 10:41", post: "把一个周末工具做到 MRR 4,200 美元", type: "单篇购买", amt: 9.99, cm: 0.28, st: "冻结中" },
  { t: "11-27 22:03", post: "Prompt Kitchen · 年度订阅", type: "订阅首期", amt: 68, cm: 1.97, st: "冻结中" },
  { t: "11-25 14:12", post: "在京都长住 30 天：真实月度账单", type: "单篇购买", amt: 4.99, cm: 0.14, st: "可提现" },
  { t: "11-21 09:30", post: "Indie Ledger · 月度订阅", type: "续费 第2期", amt: 8, cm: 0.22, st: "可提现" },
  { t: "11-18 19:55", post: "6 套中画幅胶片调色预设", type: "单篇购买", amt: 12, cm: 0.34, st: "已提现" },
];

export default function Earn() {
  const { loggedIn, openLogin, toast } = useDemo();
  const link = "https://kova.press/?ref=LINUS26";

  return (
    <main className="mx-auto max-w-[960px] space-y-6">
      <PageHeader title="分享赚钱" subtitle="把你认可的专栏和付费内容分享给朋友，成交即可获得一级推广佣金" />

      <section className="card-elevated rounded-3xl bg-gradient-to-br from-earn-soft/80 via-surface to-surface p-6 sm:p-8">
        <h2 className="font-editorial text-xl font-bold">三步开始赚取美元佣金</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            { n: "01", title: "复制专属链接", desc: "登录点击任意文章的「分享赚佣」按钮，自动附带你的专属推广码" },
            { n: "02", title: "30 天内成交计佣", desc: "好友购买单篇或订阅专栏，你获得平台抽成的 20%（订阅前 12 期续费均计）" },
            { n: "03", title: "满 $20 提现银行卡", desc: "佣金冻结 7 天覆退款期后转可提现，在「我的」经 Stripe / Payoneer 结算" },
          ].map((s) => (
            <div key={s.n} className="rounded-2xl border border-line bg-surface/90 p-4">
              <div className="font-editorial text-lg font-bold text-earn">{s.n}</div>
              <div className="mt-1 text-sm font-semibold">{s.title}</div>
              <p className="mt-1 text-xs leading-relaxed text-muted">{s.desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted">合规说明：仅设一级真实成交分佣，无下线抽成；自买自推或无点击归因订单不计佣金。</p>
      </section>

      {!loggedIn ? (
        <section className="card-elevated rounded-3xl p-12 text-center">
          <h3 className="font-editorial text-xl font-bold">登录后生成你的专属推广链接</h3>
          <p className="mt-1.5 text-sm text-muted">使用 X 账号一键登录，立刻查看点击与佣金统计</p>
          <button
            onClick={openLogin}
            className="mt-5 rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            使用 X 登录
          </button>
        </section>
      ) : (
        <>
          <section className="card-elevated rounded-3xl p-6">
            <h3 className="flex items-center gap-2 text-sm font-bold">
              <Link2 size={16} className="text-brand" /> 我的全站专属链接
            </h3>
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <input
                readOnly
                value={link}
                className="flex-1 rounded-xl border border-line bg-bg px-4 py-3 text-sm text-muted outline-none"
              />
              <button
                onClick={() => toast("已复制专属推广链接")}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
              >
                <Copy size={15} /> 一键复制
              </button>
            </div>
            <p className="mt-2 text-xs text-muted">在任意文章、动态或创作者主页网址后添加 ?ref=LINUS26 均可自动归因。</p>
          </section>

          <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <StatCard label="累计佣金 (USD)" value="$128.40" accent />
            <StatCard label="冻结中 / 可提现" value="$2.25 / $42.18" />
            <StatCard label="带来订单" value="214" sub="转化率 3.2%" />
            <StatCard label="有效点击" value="6,689" sub="近 30 天 1,204" />
          </section>

          <section className="card-elevated overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h3 className="text-sm font-bold">佣金流水明细</h3>
              <div className="hidden gap-4 text-xs text-muted sm:flex">
                <span className="flex items-center gap-1"><MousePointerClick size={13} /> 点击归因</span>
                <span className="flex items-center gap-1"><ShoppingBag size={13} /> 真实成交</span>
                <span className="flex items-center gap-1"><TrendingUp size={13} /> 自动结算</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-2/60 text-left text-xs text-muted">
                  <tr>
                    <th className="px-6 py-3 font-medium">时间</th>
                    <th className="font-medium">关联内容</th>
                    <th className="font-medium">订单类型</th>
                    <th className="font-medium">成交额</th>
                    <th className="font-medium">分佣</th>
                    <th className="pr-6 font-medium">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.t} className="border-t border-line">
                      <td className="whitespace-nowrap px-6 py-3.5 text-muted">{r.t}</td>
                      <td className="max-w-[260px] truncate pr-3 font-medium">{r.post}</td>
                      <td className="whitespace-nowrap text-muted">{r.type}</td>
                      <td className="tabular-nums">${r.amt.toFixed(2)}</td>
                      <td className="font-semibold tabular-nums text-earn">+${r.cm.toFixed(2)}</td>
                      <td className="pr-6">
                        <span
                          className={
                            r.st === "可提现"
                              ? "rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-medium text-ok"
                              : r.st === "冻结中"
                                ? "rounded-full bg-paid-soft px-2.5 py-0.5 text-xs font-medium text-paid"
                                : "text-xs text-muted"
                          }
                        >
                          {r.st}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="text-center">
            <Link
              href="/me"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-5 py-2.5 text-sm font-medium hover:bg-surface-2"
            >
              <Wallet size={15} /> 前往「我的」申请提现
            </Link>
          </div>
        </>
      )}
    </main>
  );
}
