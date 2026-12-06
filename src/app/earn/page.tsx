"use client";
import Link from "next/link";
import { useState } from "react";
import { Gift } from "lucide-react";
import { getCreator, moneyFromCents } from "@/lib/mock";
import {
  ledgerState,
  newId,
  reader,
  selectRole,
  split,
  total,
} from "@/lib/demo";
import { change, useDemo } from "@/components/demo-context";
import { Copy } from "@/components/ui";
import { Settlement } from "@/components/settlements";
const payouts = ["稍后补填", "支付宝", "银行卡", "PayPal"];
export default function Earn() {
  const { s } = useDemo();
  const [err, setErr] = useState("");
  const [payoutChoice, setPayoutChoice] = useState(payouts[0]);
  if (s.role === "站长")
    return (
      <main className="narrow">
        <h1>推广联盟</h1>
        <Link className="btn" href="/me/">
          进入站长复核工作台
        </Link>
      </main>
    );
  if (!reader(s) || !s.affiliate)
    return (
      <main className="register-wrap">
        <section className="registration">
          <div className="stamp">
            <Gift size={26} />
          </div>
          <h1>
            加入 Kova Press
            <br />
            推广联盟
          </h1>
          <p>
            推广我们的产品，每成交一单可获得佣金。支持<strong>专属链接</strong>
            和<strong>优惠码</strong>两种方式。
          </p>
          <form
            className="form"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                name = String(f.get("name")).trim();
              if (!name) {
                setErr("请填写名称或昵称");
                return;
              }
              await change((d) => {
                if (d.role === "站长") return;
                if (!reader(d))
                  selectRole(
                    d,
                    d.memberUntil > Date.now() ? "平台会员" : "普通用户",
                  );
                if (!d.affiliate)
                  d.affiliate = {
                    name,
                    email: String(f.get("email")),
                    payout: String(f.get("payout")),
                    code:
                      "KOVA-" +
                      newId().replaceAll("-", "").slice(0, 8).toUpperCase(),
                  };
              });
            }}
          >
            <label>
              名称 / 昵称
              <input
                name="name"
                required
                maxLength={40}
                placeholder="你的推广者名称"
              />
            </label>
            <label>
              邮箱 <small>登录与结算通知</small>
              <input
                type="email"
                name="email"
                required
                placeholder="name@example.com"
              />
            </label>
            <label>
              演示密码
              <input
                type="password"
                name="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="至少 6 位，请使用演示密码"
              />
            </label>
            <div className="field-block">
              <span className="field-label">
                收款方式 <small>佣金结算，可后续补填</small>
              </span>
              <input type="hidden" name="payout" value={payoutChoice} />
              <div className="seg payout-seg" role="radiogroup" aria-label="收款方式">
                {payouts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={payoutChoice === p}
                    className={payoutChoice === p ? "on" : undefined}
                    onClick={() => setPayoutChoice(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn primary full">免费开通推广联盟</button>
            {err && <p role="alert">{err}</p>}
            <small>仅限本机演示。请使用样例资料，密码仅校验长度。</small>
          </form>
        </section>
      </main>
    );
  const a = s.affiliate,
    url = location.origin + "/?ref=" + a.code;
  const sample = split(1990),
    confirmed = s.ledger.filter((r) => ledgerState(s, r) !== "待确认");
  return (
    <main className="dashboard">
      <div className="page-heading">
        <h1>推广工作台</h1>
        <span>{a.name}</span>
      </div>
      <div className="two-col">
        <section className="panel">
          <h2>专属推广方式</h2>
          <label>
            专属链接
            <div className="copy-line">
              <input readOnly value={url} />
              <Copy value={url} />
            </div>
          </label>
          <label>
            专属优惠码
            <div className="copy-line">
              <input readOnly value={a.code} />
              <Copy value={a.code} />
            </div>
          </label>
          <small>新客首次月付可使用优惠码减 ¥1，按实收金额计佣。</small>
        </section>
        <section className="panel">
          <h2>我的邀请</h2>
          <div className="numbers">
            <div>
              <strong>{s.invitees.length}</strong>
              <small>已邀请人数</small>
            </div>
            <div>
              <strong>{s.ledger.length}</strong>
              <small>有效首订数</small>
            </div>
          </div>
          <div className="field-block">
            <span className="field-label">收款方式</span>
            <div className="seg payout-seg" role="radiogroup" aria-label="收款方式">
              {payouts.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={a.payout === p}
                  className={a.payout === p ? "on" : undefined}
                  onClick={() => {
                    void change((d) => {
                      if (reader(d) && d.affiliate) d.affiliate.payout = p;
                    });
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>
      <section className="panel">
        <h2>佣金账本</h2>
        <div className="numbers">
          {["待确认", "可申请", "申请中", "已结算"].map((status) => (
            <div key={status}>
              <strong>
                {moneyFromCents(
                  total(s.ledger.filter((r) => ledgerState(s, r) === status)),
                )}
              </strong>
              <small>{status}</small>
            </div>
          ))}
        </div>
        <small>
          已确认收益 {moneyFromCents(total(confirmed))}，含申请中与已结算款项。
        </small>
        {s.ledger.map((r) => (
          <div key={r.order} className="ledger-row">
            <b>{r.order}</b>
            <span>
              {r.reader} · {getCreator(r.author).publication}
            </span>
            <span>
              {moneyFromCents(split(r.gross).commission)} · {ledgerState(s, r)}
            </span>
          </div>
        ))}
        {!s.ledger.length && (
          <button
            className="btn"
            onClick={() =>
              change((d) => {
                if (!reader(d) || !d.affiliate || d.ledger.length) return;
                d.invitees = [
                  "演示读者 1",
                  "演示读者 2",
                  "演示读者 3",
                  "仅注册读者 4",
                ];
                d.ledger = [
                  ["owenmetrics", 1990],
                  ["linusbuild", 2900],
                  ["promptlab", 2490],
                ].map(([author, gross], i) => ({
                  order: "DEMO-120" + (i + 1),
                  reader: "演示读者 " + (i + 1),
                  author: String(author),
                  gross: Number(gross),
                  availableAt: Date.now() + (i === 2 ? 7 : -1) * 86400000,
                }));
              })
            }
          >
            载入 3 笔演示首订
          </button>
        )}
      </section>
      <Settlement />
      <section className="panel">
        <h2>一笔首订如何分配</h2>
        <p>
          仅一级新客的首次有效专栏月付计佣。以实收 ¥19.90 为例，渠道成本{" "}
          {moneyFromCents(sample.fee)} 后，可分配 {moneyFromCents(sample.pool)}
          。作者得 {moneyFromCents(sample.creator)}，推广者得平台份额的 20% 即{" "}
          {moneyFromCents(sample.commission)}，平台余{" "}
          {moneyFromCents(sample.retained)}。
        </p>
        <p className="hint">
          首个有效邀请保留 30 天。自邀、续订、会员与模板订单均排除。观察期为 7
          天。试点退出时有效尾款免门槛，预计 15
          个工作日内清算，在途订单观察期结束后补结。首轮站长零押金。
        </p>
      </section>
    </main>
  );
}
