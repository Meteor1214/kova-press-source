"use client";

import clsx from "clsx";
import { useState } from "react";
import { Bold, Heading2, ImagePlus, Italic, Link2, List, Lock, Quote, Scissors } from "lucide-react";
import { useDemo } from "@/components/demo-context";
import { PageHeader } from "@/components/ui";

const vis = [
  { id: "public", name: "公开免费", desc: "所有人可见，利好搜索与传播" },
  { id: "login", name: "登录可见", desc: "登录账号后即可免费阅读全文" },
  { id: "subscribers", name: "订阅者专享", desc: "仅付费订阅本专栏的读者可读" },
  { id: "paid", name: "单篇付费解锁", desc: "分割线以下需美元购买解锁" },
];

export default function Write() {
  const { loggedIn, openLogin, toast } = useDemo();
  const [kind, setKind] = useState<"note" | "post">("post");
  const [v, setV] = useState("paid");
  const [price, setPrice] = useState("9.99");
  const p = parseFloat(price) || 0;
  const fee = p * 0.029 + 0.3;
  const net = Math.max(p - fee, 0);

  if (!loggedIn)
    return (
      <main className="mx-auto max-w-[960px]">
        <PageHeader title="创作工作台" />
        <div className="card-elevated rounded-3xl p-14 text-center">
          <h2 className="font-editorial text-2xl font-bold">登录后即可开始发布</h2>
          <p className="mt-1.5 text-sm text-muted">任何登录用户都可以创建专栏、发布视觉动态或设置单篇付费内容。</p>
          <button
            onClick={openLogin}
            className="mt-6 rounded-full bg-brand px-7 py-2.5 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            使用 X 登录
          </button>
        </div>
      </main>
    );

  return (
    <main className="mx-auto max-w-[1120px]">
      <PageHeader title="创作工作台" subtitle="支持插入付费分割线，实时测算扣通道费后的创作者净收入">
        <div className="flex rounded-full border border-line bg-surface p-0.5 text-xs">
          {(["post", "note"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={clsx(
                "rounded-full px-4 py-1.5 transition",
                kind === k ? "bg-text font-semibold text-bg" : "text-muted hover:text-text",
              )}
            >
              {k === "post" ? "写长文" : "发视觉动态"}
            </button>
          ))}
        </div>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-[1fr_330px]">
        <div className="card-elevated overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center gap-1 border-b border-line bg-surface-2/40 px-4 py-2.5 text-muted">
            {[Bold, Italic, Heading2, Quote, List, Link2, ImagePlus].map((I, i) => (
              <button key={i} className="rounded-lg p-2 hover:bg-surface-2 hover:text-text">
                <I size={16} />
              </button>
            ))}
            {kind === "post" && (
              <button className="ml-auto flex items-center gap-1.5 rounded-full border border-brand/35 bg-brand-soft px-3.5 py-1.5 text-xs font-semibold text-brand hover:bg-brand hover:text-brand-fg">
                <Scissors size={13} /> 插入付费分割线
              </button>
            )}
          </div>

          <div className="p-6 sm:p-9">
            {kind === "post" && (
              <>
                <textarea
                  rows={2}
                  defaultValue="把一个周末工具做到 MRR 4,200 美元：从定价试验到冷启动全复盘"
                  className="font-editorial min-h-[88px] w-full resize-none overflow-hidden bg-transparent text-2xl font-bold leading-normal outline-none sm:text-3xl"
                />
                <input
                  defaultValue="拆解选题验证、第一版落地页、3 轮涨价实验的真实转化曲线和支付踩坑"
                  className="mt-2 w-full bg-transparent text-base text-muted outline-none"
                />
              </>
            )}

            <div contentEditable suppressContentEditableWarning className="mt-6 min-h-[120px] space-y-4 text-[17px] leading-[1.85] outline-none">
              <p>这篇文章回答的是很多独立创作者反复问我的同一个问题：不融资、不组大团队，一个人能不能把小众工具做到稳定盈利？</p>
              <p>先放结论：决定生死的一向不是技术栈，而是「切入一个已经有人愿意掏钱包的痛点」。</p>
            </div>

            {kind === "post" && (
              <>
                <div className="my-7 flex items-center gap-3 text-xs font-semibold text-brand">
                  <div className="h-px flex-1 border-t border-dashed border-brand/45" />
                  <span className="flex items-center gap-1.5 rounded-full border border-brand/35 bg-brand-soft px-3.5 py-1">
                    <Lock size={12} /> 付费分割线 · 以下内容服务端加密，仅付费后下发
                  </span>
                  <div className="h-px flex-1 border-t border-dashed border-brand/45" />
                </div>
                <div contentEditable suppressContentEditableWarning className="min-h-[150px] space-y-4 text-[17px] leading-[1.85] outline-none">
                  <p>第一版只花了两天。一页清晰说明价值的落地页 + 核心工具 + Stripe Checkout 付款按钮……</p>
                  <p className="text-muted">继续撰写付费正文…</p>
                </div>
              </>
            )}

            {kind === "note" && (
              <div className="mt-5 grid grid-cols-4 gap-2.5">
                {[1, 2, 3].map((n) => (
                  <img key={n} src={`/img/${n + 20}.jpg`} alt="" className="aspect-square rounded-2xl object-cover" />
                ))}
                <button className="grid aspect-square place-items-center rounded-2xl border border-dashed border-line text-muted hover:border-brand hover:text-brand">
                  <ImagePlus size={22} />
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <section className="card-elevated rounded-2xl p-5">
            <h3 className="mb-3 text-sm font-bold">访问权限设置</h3>
            <div className="space-y-2">
              {vis.map((o) => (
                <button
                  key={o.id}
                  onClick={() => setV(o.id)}
                  className={clsx(
                    "w-full rounded-xl border p-3 text-left transition",
                    v === o.id ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2/60",
                  )}
                >
                  <div className="text-sm font-semibold">{o.name}</div>
                  <div className="text-xs text-muted">{o.desc}</div>
                </button>
              ))}
            </div>
          </section>

          {v === "paid" && (
            <section className="card-elevated rounded-2xl p-5">
              <h3 className="mb-3 text-sm font-bold">单篇售价 (USD)</h3>
              <div className="flex items-center rounded-xl border border-line bg-bg px-3.5">
                <span className="text-muted">$</span>
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-transparent px-2 py-2.5 text-sm font-semibold outline-none"
                />
              </div>
              <div className="mt-2.5 flex gap-1.5">
                {["2.99", "4.99", "9.99", "19.99"].map((x) => (
                  <button
                    key={x}
                    onClick={() => setPrice(x)}
                    className="rounded-full border border-line px-2.5 py-1 text-xs text-muted hover:border-brand hover:text-brand"
                  >
                    ${x}
                  </button>
                ))}
              </div>
              <div className="mt-4 space-y-1.5 rounded-xl bg-bg p-3.5 text-xs">
                <div className="flex justify-between text-muted">
                  <span>读者支付</span>
                  <span className="tabular-nums">${p.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Stripe 通道费（约 2.9% + $0.30）</span>
                  <span className="tabular-nums">−${fee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>平台服务费（净额 15%）</span>
                  <span className="tabular-nums">−${(net * 0.15).toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-sm font-bold text-ok">
                  <span>作者每单净得</span>
                  <span className="tabular-nums">${(net * 0.85).toFixed(2)}</span>
                </div>
              </div>
              {p > 0 && p < 2.99 && <p className="mt-2 text-xs text-earn">最低售价建议为 $2.99</p>}
            </section>
          )}

          <button
            onClick={() => toast("内容已发布到广场（演示）")}
            className="w-full rounded-full bg-brand py-3 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
          >
            立即发布
          </button>
          <button className="w-full rounded-full border border-line bg-surface py-2.5 text-sm font-semibold text-muted hover:text-text">
            保存为草稿
          </button>
        </aside>
      </div>
    </main>
  );
}
