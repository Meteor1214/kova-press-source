"use client";

import { createContext, useContext, useState } from "react";
import { Check, CreditCard, Lock, ShieldCheck, X } from "lucide-react";
import clsx from "clsx";
import { fmtUSD, getCreator } from "@/lib/mock";
import { useDemo } from "./demo-context";

type Checkout = { title: string; amount: number; onPaid?: () => void } | null;

type ModalState = {
  openSubscribe: (handle: string) => void;
  openCheckout: (c: NonNullable<Checkout>) => void;
};

const Ctx = createContext<ModalState | null>(null);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const { requireLogin } = useDemo();
  const [sub, setSub] = useState<string | null>(null);
  const [checkout, setCheckout] = useState<Checkout>(null);

  return (
    <Ctx.Provider
      value={{
        openSubscribe: (h) => requireLogin(() => setSub(h)),
        openCheckout: (c) => requireLogin(() => setCheckout(c)),
      }}
    >
      {children}
      {sub && (
        <SubscribeModal
          handle={sub}
          onClose={() => setSub(null)}
          onPay={(title, amount) => {
            setSub(null);
            setCheckout({ title, amount });
          }}
        />
      )}
      {checkout && <CheckoutModal c={checkout} onClose={() => setCheckout(null)} />}
    </Ctx.Provider>
  );
}

export function useSubscribe() {
  const v = useContext(Ctx);
  if (!v) throw new Error("ModalProvider missing");
  return v;
}

function Backdrop({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="float-elevated relative w-full max-w-[440px] rounded-3xl p-7" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-5 top-5 rounded-full p-1 text-muted hover:bg-surface-2 hover:text-text">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

function SubscribeModal({ handle, onClose, onPay }: { handle: string; onClose: () => void; onPay: (t: string, a: number) => void }) {
  const c = getCreator(handle);
  const { toast } = useDemo();
  const [plan, setPlan] = useState<"free" | "month" | "year">("year");
  const plans = [
    { id: "free" as const, name: "免费关注", price: "免费", desc: "接收公开文章与视觉动态" },
    { id: "month" as const, name: "月度订阅", price: `${fmtUSD(c.monthly)}/月`, desc: "解锁全部订阅专享与往期归档" },
    {
      id: "year" as const,
      name: "年度订阅",
      price: `${fmtUSD(c.yearly)}/年`,
      desc: `折合 ${fmtUSD(c.yearly / 12)}/月 · 推荐`,
      save: `省 ${Math.round((1 - c.yearly / (c.monthly * 12)) * 100)}%`,
    },
  ];
  return (
    <Backdrop onClose={onClose}>
      <div className="flex items-center gap-3.5">
        <img src={c.pubAvatar} alt="" className="h-14 w-14 rounded-2xl object-cover ring-2 ring-line" />
        <div>
          <div className="text-xs font-medium text-brand">{c.field}专栏</div>
          <h3 className="font-editorial text-xl font-bold">{c.publication}</h3>
          <p className="text-xs text-muted">由 {c.name} 主理 · {c.subscribers} 订阅者</p>
        </div>
      </div>
      <div className="mt-5 flex flex-col gap-2.5">
        {plans.map((p) => (
          <button
            key={p.id}
            onClick={() => setPlan(p.id)}
            className={clsx(
              "flex items-center justify-between rounded-2xl border p-4 text-left transition",
              plan === p.id ? "border-brand bg-brand-soft" : "border-line hover:bg-surface-2/60",
            )}
          >
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold">
                {p.name}
                {"save" in p && p.save && (
                  <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-semibold text-brand-fg">{p.save}</span>
                )}
              </div>
              <div className="mt-0.5 text-xs text-muted">{p.desc}</div>
            </div>
            <div className="font-editorial text-base font-bold tabular-nums">{p.price}</div>
          </button>
        ))}
      </div>
      <button
        onClick={() => {
          if (plan === "free") {
            onClose();
            toast(`已关注 ${c.publication}`);
          } else onPay(`${c.publication} · ${plan === "month" ? "月付" : "年付"}订阅`, plan === "month" ? c.monthly : c.yearly);
        }}
        className="mt-5 w-full rounded-xl bg-brand py-3 text-sm font-semibold text-brand-fg hover:bg-brand-hover"
      >
        {plan === "free" ? "免费关注" : "前往安全付款"}
      </button>
      <p className="mt-3 text-center text-xs text-muted">支持信用卡 / Apple Pay / Google Pay，随时可取消</p>
    </Backdrop>
  );
}

function CheckoutModal({ c, onClose }: { c: NonNullable<Checkout>; onClose: () => void }) {
  const { toast } = useDemo();
  const [paying, setPaying] = useState(false);
  return (
    <Backdrop onClose={onClose}>
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
        <Lock size={13} /> Stripe Checkout 安全收银台（演示环境，不扣费）
      </div>
      <h3 className="font-editorial mt-3 text-lg font-bold leading-snug">{c.title}</h3>
      <div className="font-editorial mt-1.5 text-3xl font-bold tabular-nums text-brand">{fmtUSD(c.amount)}</div>
      <div className="mt-5 grid grid-cols-2 gap-2.5">
        <button className="rounded-xl bg-text py-2.5 text-sm font-semibold text-bg">Apple Pay</button>
        <button className="rounded-xl border border-line bg-surface-2 py-2.5 text-sm font-semibold">Google Pay</button>
      </div>
      <div className="my-4 flex items-center gap-3 text-xs text-muted">
        <div className="h-px flex-1 bg-line" /> 或使用银行卡支付 <div className="h-px flex-1 bg-line" />
      </div>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-bg px-4 py-3 text-sm text-muted">
        <CreditCard size={16} /> 4242 •••• •••• 4242 <span className="ml-auto text-xs">12/29 · 123</span>
      </div>
      <button
        disabled={paying}
        onClick={() => {
          setPaying(true);
          setTimeout(() => {
            onClose();
            c.onPaid?.();
            toast("支付成功，全文与评分权限已解锁");
          }, 800);
        }}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-semibold text-brand-fg hover:bg-brand-hover disabled:opacity-60"
      >
        {paying ? "正在确认付款…" : <><Check size={17} /> 确认支付 {fmtUSD(c.amount)}</>}
      </button>
      <p className="mt-3 flex items-center justify-center gap-1 text-xs text-muted">
        <ShieldCheck size={13} /> 由 Stripe 加密处理，Kova 不保存你的卡号
      </p>
    </Backdrop>
  );
}
