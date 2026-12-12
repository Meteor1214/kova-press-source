"use client";
import { useState } from "react";
import Link from "next/link";
import { Eye, ImagePlus, X, PenLine } from "lucide-react";
import { change, useDemo } from "@/components/demo-context";
import { useModal } from "@/components/modals";
import { Gate, Dialog } from "@/components/ui";
import { RichEditor } from "@/components/rich-editor";
import {
  Photo,
  ArticleBody,
  plainDocument,
  photoIds,
} from "@/components/article-body";
import { member, newId, reader, usedQuota, type Draft } from "@/lib/demo";
import { pathFor, type Item } from "@/lib/mock";
import { importPhotos, photoTypes, maxPhotos } from "@/lib/photos";

const blank = (kind: Draft["kind"]): Draft => ({
  id: newId(),
  kind,
  title: "",
  text: "",
  access: "sample",
});
function Editor() {
  const { s, toast } = useDemo(),
    open = useModal();
  const [post, setPost] = useState<Draft>(() =>
    s.draft?.kind === "post" ? s.draft : blank("post"),
  );
  const [note, setNote] = useState<Draft>(
    () => s.noteDraft ?? (s.draft?.kind === "note" ? s.draft : blank("note")),
  );
  const [kind, setKind] = useState<Draft["kind"]>(
    s.draft?.kind ?? (s.noteDraft ? "note" : "post"),
  );
  const [result, setResult] = useState(""),
    [published, setPublished] = useState(""),
    [preview, setPreview] = useState(false),
    [busy, setBusy] = useState(false);
  const long = kind === "post",
    draft = long ? post : note,
    setDraft = long ? setPost : setNote;
  const doc = draft.rich ?? plainDocument(draft.text, draft.photos);
  const photos = photoIds(doc);
  const limit = member(s) ? 20 : 3,
    used = usedQuota(s);
  const title =
    draft.title.trim() ||
    (long ? "" : Array.from(draft.text.trim()).slice(0, 30).join(""));
  const count = Array.from(draft.text.replace(/\s/g, "")).length;
  function update(fields: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...fields }));
    setResult("");
    setPublished("");
  }
  async function attach(files: File[]) {
    if (!files.length) return;
    setBusy(true);
    try {
      const ids = await importPhotos(files, maxPhotos - photos.length);
      update({ photos: [...photos, ...ids] });
    } catch (e) {
      setResult(e instanceof Error ? e.message : "添加图片失败。");
    } finally {
      setBusy(false);
    }
  }
  async function save(publish: boolean) {
    if (busy) return;
    setPublished("");
    if (publish && (!title || !count)) {
      setResult(long ? "请填写标题与正文。" : "请至少写一个字。");
      return;
    }
    if (photos.length > maxPhotos) {
      setResult("每篇最多 9 张图片，请删除多余的图片。");
      return;
    }
    const item: Item = {
      id: "local-" + draft.id,
      kind,
      author: "linusbuild",
      access:
        draft.access === "sample" ? (long ? "article" : "open") : draft.access,
      title,
      autoTitle: !long && !draft.title.trim(),
      text:
        draft.access === "members"
          ? "订阅本专栏可阅读这篇新作。"
          : Array.from(draft.text.trim())
              .slice(!long && !draft.title.trim() ? 30 : 0, 100)
              .join(""),
      body: draft.text.trim().split(/\n+/),
      rich: doc,
      cover:
        (draft.access !== "members" && photos[0]) ||
        (long ? "/img/17.jpg" : "/img/19.jpg"),
      date: new Date().toISOString(),
      weekViews: 0,
      likes: 0,
    };
    setBusy(true);
    try {
      await change((d) => {
        if (!reader(d)) throw Error("请登录后再试。");
        if (publish) {
          if (d.published.some((i) => i.id === item.id))
            throw Error("这份草稿已经发布。");
          if (usedQuota(d) >= (member(d) ? 20 : 3))
            throw Error("今日额度已用完，仍可保存草稿。");
          d.published.unshift(item);
        }
        // Migrate the original single draft without losing a saved short post.
        if (d.draft?.kind === "note") {
          d.noteDraft = d.draft;
          d.draft = null;
        }
        if (long) d.draft = publish ? null : draft;
        else d.noteDraft = publish ? null : draft;
      });
      if (publish) {
        setDraft(blank(kind));
        setPublished(pathFor(item));
        setResult("发布成功。");
      } else {
        setResult("草稿已保存到此浏览器。");
        toast("草稿已保存");
      }
    } catch (e) {
      setResult(
        e instanceof DOMException
          ? "浏览器存储空间不足，请清理后重试。"
          : e instanceof Error
            ? e.message
            : "保存失败，请重试。",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="dashboard composer">
      <div className="page-heading">
        <h1>创作工作台</h1>
        <div className="seg">
          {(["post", "note"] as const).map((k) => (
            <button
              key={k}
              disabled={busy}
              aria-pressed={kind === k}
              onClick={() => {
                setKind(k);
                setResult("");
                setPublished("");
              }}
            >
              {k === "post" ? "写长文" : "发动态"}
            </button>
          ))}
        </div>
      </div>
      <div className="write-layout">
        <section className="panel manuscript">
          <div className="section-line">
            <span className="writing-label">
              <PenLine size={15} />
              {long ? "长文" : "动态"}
            </span>
            <button
              type="button"
              className="text-btn"
              disabled={busy}
              onClick={() => setPreview(true)}
            >
              <Eye size={15} /> 预览
            </button>
          </div>
          <input
            aria-label="作品标题"
            className="draft-title"
            value={draft.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder={long ? "为文章起一个标题" : "动态标题（选填）"}
          />
          {long ? (
            <RichEditor
              key={post.id}
              value={doc}
              onChange={(rich, text) => update({ rich, text })}
              busy={busy}
              setBusy={setBusy}
              report={setResult}
            />
          ) : (
            <>
              <textarea
                aria-label="动态正文"
                className="note-text"
                rows={7}
                value={note.text}
                placeholder="分享此刻的想法…"
                onChange={(e) => update({ text: e.target.value })}
              />
              <div className="note-photos">
                {photos.map((id, i) => (
                  <figure key={id}>
                    <Photo src={id} alt={"配图 " + (i + 1)} />
                    <button
                      className="icon remove-photo"
                      disabled={busy}
                      aria-label="删除图片"
                      onClick={() =>
                        update({ photos: photos.filter((p) => p !== id) })
                      }
                    >
                      <X size={16} />
                    </button>
                  </figure>
                ))}
                {photos.length < maxPhotos && (
                  <label>
                    <ImagePlus size={22} />
                    {busy ? "处理中" : "添加照片"}
                    <input
                      type="file"
                      disabled={busy}
                      accept={photoTypes}
                      multiple
                      aria-label="添加照片"
                      onChange={(e) => {
                        void attach(Array.from(e.target.files ?? []));
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </>
          )}
          <div className="editor-stats">
            <small>{long ? "可粘贴或拖入图片" : "支持 JPG、PNG 和 HEIC"}</small>
            <small>
              {count} 字 · {photos.length} / {maxPhotos} 张图片
            </small>
          </div>
        </section>
        <aside className="panel form publish-panel">
          <h2>发布设置</h2>
          <label>
            访问权限
            <select
              value={draft.access}
              onChange={(e) =>
                update({ access: e.target.value as Draft["access"] })
              }
            >
              <option value="sample">公开可读</option>
              <option value="members">订阅本专栏可读</option>
            </select>
          </label>
          <div className="quota">
            <div className="section-line">
              <span>今日已发</span>
              <strong>
                {used} / {limit}
              </strong>
            </div>
            <progress value={used} max={limit} aria-label="今日已发" />
            <small>
              还可发布 {Math.max(0, limit - used)} 条 · 每日零点重置
            </small>
          </div>
          {used >= limit && (
            <p>
              今日额度已用完，可继续保存草稿。
              {!member(s) && (
                <button
                  className="text-btn"
                  onClick={() => open({ type: "membership" })}
                >
                  查看会员权益
                </button>
              )}
            </p>
          )}
          <button
            className="btn primary"
            disabled={busy || used >= limit}
            onClick={() => save(true)}
          >
            发布帖子
          </button>
          <button className="btn" disabled={busy} onClick={() => save(false)}>
            保存草稿
          </button>
          {result && (
            <p role="status">
              {result}
              {published && (
                <Link className="inline-link" href={published}>
                  查看作品
                </Link>
              )}
            </p>
          )}
          <small>草稿和发布的内容仅保存在此浏览器。</small>
        </aside>
      </div>
      {preview && (
        <Dialog title="发布预览" wide onClose={() => setPreview(false)}>
          <div className="draft-preview">
            {(long || draft.title.trim()) && <h2>{title || "未命名作品"}</h2>}
            <ArticleBody doc={doc} />
          </div>
        </Dialog>
      )}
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
