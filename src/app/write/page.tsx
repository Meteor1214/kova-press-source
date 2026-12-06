"use client";
import { useState } from "react";
import { change, useDemo } from "@/components/demo-context";
import { useModal } from "@/components/modals";
import { Gate } from "@/components/ui";
import {
  member,
  monthKey,
  newId,
  reader,
  usedQuota,
  type Draft,
} from "@/lib/demo";
const blank = (): Draft => ({
  id: newId(),
  title: "",
  text: "",
  kind: "post",
  access: "sample",
});
function Editor() {
  const { s, toast } = useDemo(),
    open = useModal();
  const [draft, setDraft] = useState<Draft>(() => s.draft || blank()),
    [result, setResult] = useState("");
  const limit = member(s) ? 20 : 3,
    used = usedQuota(s);
  const [y, m] = monthKey().split("-").map(Number),
    resetDate = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
  async function publish() {
    if (!draft.title.trim() || !draft.text.trim()) {
      setResult("请填写标题与正文");
      return;
    }
    await change((d) => {
      if (!reader(d) || d.published.some((i) => i.id === "local-" + draft.id))
        return;
      if (usedQuota(d) >= (member(d) ? 20 : 3)) {
        setResult("本月额度已用完，仍可保存草稿。");
        return;
      }
      const paras = draft.text.trim().split(/\n+/),
        summary =
          draft.access === "members"
            ? "订阅本专栏可阅读这篇新作。"
            : paras[0].slice(0, 100);
      d.published.unshift({
        id: "local-" + draft.id,
        kind: draft.kind,
        author: "linusbuild",
        access:
          draft.access === "sample" && draft.kind === "note"
            ? "open"
            : draft.access,
        title: draft.title.trim(),
        text: summary,
        body: paras,
        cover: draft.kind === "note" ? "/img/19.jpg" : "/img/17.jpg",
        date: new Date().toISOString(),
        weekViews: 0,
        likes: 0,
      });
      d.draft = null;
      setDraft(blank());
      setResult("发布成功，已加入我的作品与内容广场。");
    });
  }
  return (
    <main className="dashboard">
      <div className="page-heading">
        <h1>创作工作台</h1>
      </div>
      <div className="write-layout">
        <div className="panel form">
          <div className="seg">
            {(["post", "note"] as const).map((k) => (
              <button
                key={k}
                aria-pressed={draft.kind === k}
                onClick={() => setDraft({ ...draft, kind: k })}
              >
                {k === "post" ? "写长文" : "发动态"}
              </button>
            ))}
          </div>
          <label>
            作品标题
            <input
              className="draft-title"
              value={draft.title}
              placeholder="为作品起一个标题"
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            />
          </label>
          <label>
            正文
            <textarea
              rows={12}
              value={draft.text}
              placeholder="写下第一段……"
              onChange={(e) => setDraft({ ...draft, text: e.target.value })}
            />
          </label>
        </div>
        <aside className="panel form">
          <h2>发布设置</h2>
          <label>
            访问权限
            <select
              value={draft.access}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  access: e.target.value as Draft["access"],
                })
              }
            >
              <option value="sample">公开文章 / 免费样章</option>
              <option value="members">订阅本专栏可读</option>
            </select>
          </label>
          <div className="invoice">
            <small>上海时区 · {monthKey()}</small>
            <strong>
              {used} / {limit}
            </strong>
            <small>本月已用 · 剩余 {Math.max(0, limit - used)} 条</small>
            <small>{resetDate} 重置</small>
          </div>
          {used >= limit && (
            <div>
              <p>本月发帖额度已用完，草稿仍可保存。</p>
              {!member(s) && (
                <button
                  className="text-btn"
                  onClick={() => open({ type: "membership" })}
                >
                  升级平台会员
                </button>
              )}
            </div>
          )}
          <button
            className="btn primary"
            disabled={used >= limit}
            onClick={publish}
          >
            立即发布
          </button>
          <button
            className="btn"
            onClick={() =>
              change((d) => {
                if (reader(d)) {
                  d.draft = draft;
                  setResult("草稿已保存");
                  toast("草稿已保存");
                }
              })
            }
          >
            保存草稿
          </button>
          {result && <p role="status">{result}</p>}
        </aside>
      </div>
    </main>
  );
}
export default function Write() {
  const { s } = useDemo();
  return reader(s) ? (
    <Editor />
  ) : (
    <main className="narrow">
      <Gate title="登录后开始创作" />
    </main>
  );
}
