"use client";
import Link from "next/link";
import { useState } from "react";
import { getCreator, moneyFromCents } from "@/lib/mock";
import {
  ledgerState,
  reader,
  shanghaiDay,
  split,
  total,
  type State,
  type Ticket,
} from "@/lib/demo";
import { change, useDemo } from "./demo-context";
import { Copy, Dialog, QR } from "./ui";

function history(t: Ticket, msg: string) {
  t.history.push(
    new Date().toLocaleString("zh-CN", {
      timeZone: "Asia/Shanghai",
      hour12: false,
    }) +
      " · " +
      msg,
  );
}
function OriginalOrders({ ticket, s }: { ticket: Ticket; s: State }) {
  return (
    <div className="order-lines">
      {s.ledger
        .filter((r) => ticket.orders.includes(r.order))
        .map((r) => (
          <div key={r.order}>
            <strong>{r.order}</strong>
            <span>
              {getCreator(r.author).publication} · {r.reader} 首订
            </span>
            <span>
              实收 {moneyFromCents(r.gross)} · 佣金{" "}
              {moneyFromCents(split(r.gross).commission)}
            </span>
          </div>
        ))}
    </div>
  );
}
function TicketDetails({
  id,
  close,
  admin,
}: {
  id: string;
  close: () => void;
  admin: boolean;
}) {
  const { s, toast } = useDemo(),
    t = s.tickets.find((t) => t.id === id);
  const [note, setNote] = useState(""),
    [proof, setProof] = useState(""),
    [error, setError] = useState("");
  if (!t) return null;
  async function act(
    action: "通过" | "补件" | "打款" | "提交材料" | "申诉" | "答复申诉",
  ) {
    await change((d) => {
      const ticket = d.tickets.find((x) => x.id === id);
      if (!ticket) return;
      const reviewer = d.role === "站长";
      if (!reviewer && (!reader(d) || !d.affiliate)) return;
      if (["通过", "补件", "打款", "答复申诉"].includes(action) !== reviewer)
        return;
      const value = note.trim();
      if (action === "打款") {
        if (ticket.status !== "待打款") return;
        if (
          !/^\d{4,8}$/.test(proof) ||
          d.tickets.some((x) => x.proof === proof)
        ) {
          setError("请输入未登记过的 4–8 位模拟流水尾号");
          return;
        }
        ticket.proof = proof;
        ticket.status = "已结算";
        history(ticket, "站长登记打款凭证 · 尾号 " + proof);
      } else if (action === "通过") {
        if (ticket.status !== "待审核") return;
        ticket.status = "待打款";
        history(ticket, "站长审核通过，等待打款");
      } else {
        if (!value) {
          setError("请填写说明");
          return;
        }
        if (action === "补件" && ticket.status !== "待审核") return;
        if (action === "提交材料" && ticket.status !== "待补件") return;
        if (action === "答复申诉" && !ticket.appealOpen) return;
        if (action === "申诉") ticket.appealOpen = true;
        if (action === "答复申诉") ticket.appealOpen = false;
        if (action === "补件") ticket.status = "待补件";
        if (action === "提交材料") ticket.status = "待审核";
        history(
          ticket,
          (reviewer ? "站长" : "申请人") + " · " + action + " · " + value,
        );
      }
      setNote("");
      setProof("");
      setError("");
      toast("办理记录已更新");
    });
  }
  return (
    <Dialog title={admin ? "复核申请" : "申请进度"} onClose={close} wide>
      <div className="section-line">
        <b>{id}</b>
        <Copy value={id} />
      </div>
      <div className="qr-row">
        <QR
          value={"KOVA-DEMO-STATION-HUADONG-" + id}
          label="站长工作二维码（演示）"
        />
        <div>
          <b>华东编辑部 · 负责站长 陈禾</b>
          <p>加站长时请备注申请号，无需转账。</p>
          <small>
            演示工作码 · 替补 林青 · 预计 2
            个工作日首次响应。亦可在站内补件或申诉。
          </small>
        </div>
      </div>
      <small>
        申请人 {s.affiliate?.name} · 收款方式 {s.affiliate?.payout} · 合计{" "}
        {moneyFromCents(
          total(s.ledger.filter((r) => t.orders.includes(r.order))),
        )}
      </small>
      <h3>关联原单</h3>
      <OriginalOrders s={s} ticket={t} />
      <h3>办理进度 · {t.status}</h3>
      <ol className="timeline">
        {t.history.map((h, i) => (
          <li key={i}>{h}</li>
        ))}
      </ol>
      {t.appealOpen && <p>申诉待复核 · 替补负责人 林青</p>}
      {admin ? (
        <>
          {t.appealOpen && (
            <label>
              申诉处理意见
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <button className="btn" onClick={() => act("答复申诉")}>
                答复申诉
              </button>
            </label>
          )}
          {t.status === "待审核" && (
            <>
              <label>
                补件说明
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
              <div className="row">
                <button className="btn primary" onClick={() => act("通过")}>
                  审核通过
                </button>
                <button className="btn" onClick={() => act("补件")}>
                  要求补件
                </button>
              </div>
            </>
          )}
          {t.status === "待打款" && (
            <label>
              流水尾号
              <input
                inputMode="numeric"
                value={proof}
                onChange={(e) => setProof(e.target.value)}
              />
              <button className="btn primary" onClick={() => act("打款")}>
                登记打款凭证
              </button>
            </label>
          )}
        </>
      ) : (
        <>
          <label>
            补件或申诉说明
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
            />
          </label>
          <div className="row">
            {t.status === "待补件" && (
              <button className="btn primary" onClick={() => act("提交材料")}>
                提交材料
              </button>
            )}
            <button className="btn" onClick={() => act("申诉")}>
              提交申诉
            </button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </Dialog>
  );
}
export function Settlement({ admin = false }: { admin?: boolean }) {
  const { s } = useDemo(),
    [id, setId] = useState(""),
    [help, setHelp] = useState(false);
  const available = s.ledger.filter((r) => ledgerState(s, r) === "可申请");
  async function apply() {
    await change((d) => {
      if (!reader(d) || !d.affiliate) {
        setHelp(true);
        return;
      }
      const rows = d.ledger.filter((r) => ledgerState(d, r) === "可申请");
      if (!rows.length) {
        if (d.tickets[0]) setId(d.tickets[0].id);
        else setHelp(true);
        return;
      }
      const id =
        "SET-" +
        shanghaiDay().replaceAll("-", "") +
        "-" +
        String(20 + d.tickets.length).padStart(3, "0");
      const t: Ticket = {
        id,
        orders: rows.map((r) => r.order),
        status: "待审核",
        proof: "",
        history: [],
      };
      history(
        t,
        "合并锁定 " +
          rows.length +
          " 笔原单 · " +
          moneyFromCents(total(rows)) +
          " · 经办 陈禾",
      );
      d.tickets.unshift(t);
      setId(id);
    });
  }
  return (
    <section className="panel">
      <div className="section-line">
        <h2>{admin ? "站长复核工作台" : "结算与进度"}</h2>
        <small>华东编辑部</small>
      </div>
      {admin ? (
        <p className="hint">
          核对归因、观察期、原单金额与收款人，再登记模拟凭证。
        </p>
      ) : (
        <>
          <p>
            可申请 <strong>{moneyFromCents(total(available))}</strong> ·{" "}
            {available.length} 笔
          </p>
          <button className="btn primary" onClick={apply}>
            申请结算 / 联系站长
          </button>
        </>
      )}
      {!s.tickets.length && admin && (
        <p>
          暂无待复核申请。可切换到普通用户，在推广工作台载入演示原单并申请结算。
        </p>
      )}
      {s.tickets.map((t) => (
        <button className="ticket" key={t.id} onClick={() => setId(t.id)}>
          <b>{t.id}</b>
          <span>
            {t.orders.length} 笔 · {t.status} ↗
          </span>
        </button>
      ))}
      {id && <TicketDetails id={id} admin={admin} close={() => setId("")} />}
      {help && (
        <Dialog title="联系站长" onClose={() => setHelp(false)}>
          <div className="qr-row">
            <QR value="KOVA-DEMO-STATION-HUADONG" label="站长演示工作二维码" />
            <div>
              <b>陈禾 · 华东编辑部</b>
              <p>当前可申请余额为零。加站长时请备注申请号，无需转账。</p>
            </div>
          </div>
          <Link
            className="inline-link"
            href="/earn/"
            onClick={() => setHelp(false)}
          >
            进入推广联盟 ↗
          </Link>
        </Dialog>
      )}
    </section>
  );
}
