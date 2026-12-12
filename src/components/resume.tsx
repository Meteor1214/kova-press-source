"use client";
import Link from "next/link";
import { useState } from "react";
import { pathFor, type Creator, type Item } from "@/lib/mock";
import { reader, templates, type Resume, type Template } from "@/lib/demo";
import { change, useDemo } from "./demo-context";
import { useModal } from "./modals";
import { ResumeStory, storyFor } from "./resume-story";
import { Photo } from "./article-body";

function ResumeCard({
  c,
  data,
  style,
  works,
}: {
  c: Creator;
  data: Resume;
  style: Template;
  works: Item[];
}) {
  const work = works.find((item) => item.id === data.featured),
    open = useModal();
  if (style === "基础履历") {
    return <ResumeStory c={c} data={data} works={works} featured={work} />;
  }
  return (
    <div className={"resume-card layout-" + templates.indexOf(style)}>
      {style === "项目作品集" && work && (
        <div className="resume-cover">
          <Photo src={work.cover} alt="代表作封面" />
        </div>
      )}
      <div className="resume-inner">
        <small>
          {style} · {c.field}
        </small>
        <h2>{c.name}</h2>
        <p>{data.intro}</p>
        {style === "顾问履历" && data.publicService && data.service && (
          <blockquote>{data.service}</blockquote>
        )}
        {data.publicExperience && data.experience && (
          <section>
            <h3>经历</h3>
            <p className="preserve">{data.experience}</p>
          </section>
        )}
        {work && (
          <section>
            <h3>{style === "顾问履历" ? "精选案例" : "代表作"}</h3>
            <Link className="inline-link" href={pathFor(work)}>
              {work.title} ↗
            </Link>
          </section>
        )}
        {style === "项目作品集" && (
          <div className="case-grid">
            {works
              .filter((i) => i.id !== data.featured)
              .slice(0, 2)
              .map((i) => (
                <Link key={i.id} href={pathFor(i)}>
                  <Photo src={i.cover} />
                  <b>{i.title}</b>
                </Link>
              ))}
          </div>
        )}
        {style !== "顾问履历" && data.publicService && data.service && (
          <section>
            <h3>合作方向</h3>
            <p>{data.service}</p>
          </section>
        )}
        {style === "顾问履历" && c.contact && (
          <button
            className="btn"
            onClick={() => open({ type: "contact", handle: c.handle })}
          >
            提交合作请求
          </button>
        )}
      </div>
    </div>
  );
}
export function ResumePanel({ c, works }: { c: Creator; works: Item[] }) {
  const { s, toast } = useDemo(),
    open = useModal(),
    own = reader(s) && c.handle === "linusbuild";
  const data =
    c.handle === "linusbuild"
      ? { headline: "从一个小工具开始，\n记下独立开发的日常。", ...s.resume }
      : {
          ...storyFor(c),
          experience: works
            .slice(-2)
            .reverse()
            .map((i) => i.date.slice(0, 10) + " · 发表《" + i.title + "》")
            .join("\n"),
          service: c.contact ? c.field + "项目合作" : "",
          featured: works[0]?.id ?? "",
          publicExperience: true,
          publicService: true,
        };
  const applied = c.handle === "linusbuild" ? s.applied : "基础履历";
  const [preview, setPreview] = useState<Template>(applied),
    [edit, setEdit] = useState<Resume | null>(null),
    [compare, setCompare] = useState(false);
  const owned =
    preview === "基础履历" ||
    s.orders.some(
      (o) => o.product.kind === "template" && o.product.template === preview,
    );
  return (
    <section>
      {own && (
        <div className="panel">
          <div className="section-line">
            <h2>编辑与试穿</h2>
            <button className="btn" onClick={() => setEdit({ ...data })}>
              编辑履历
            </button>
          </div>
          {edit && (
            <form
              className="form"
              onSubmit={async (e) => {
                e.preventDefault();
                await change((d) => {
                  if (reader(d)) d.resume = edit;
                });
                setEdit(null);
                toast("履历已保存");
              }}
            >
              <label>
                履历封面
                <select
                  aria-label="履历封面"
                  value={edit.coverId ?? ""}
                  onChange={(e) =>
                    setEdit({ ...edit, coverId: e.target.value })
                  }
                >
                  <option value="">跟随代表作</option>
                  <option value="light">光影长阶 · 预设</option>
                  <option value="plain">纯色</option>
                  <optgroup label="从我的作品选图">
                    {works
                      .filter((item) => item.cover)
                      .map((item) => (
                        <option value={item.id} key={item.id}>
                          {item.title}
                        </option>
                      ))}
                  </optgroup>
                </select>
              </label>
              <div className="two-col">
                <label>
                  职业
                  <input
                    maxLength={12}
                    placeholder={c.field}
                    value={edit.occupation ?? ""}
                    onChange={(e) =>
                      setEdit({ ...edit, occupation: e.target.value })
                    }
                  />
                </label>
                <label>
                  所在城市
                  <input
                    maxLength={12}
                    placeholder="选填"
                    value={edit.city ?? ""}
                    onChange={(e) => setEdit({ ...edit, city: e.target.value })}
                  />
                </label>
              </div>
              <label>
                故事标题
                <textarea
                  rows={2}
                  value={edit.headline ?? ""}
                  placeholder="换行可分成两行显示"
                  onChange={(e) =>
                    setEdit({ ...edit, headline: e.target.value })
                  }
                />
              </label>
              {(
                [
                  ["intro", "简介"],
                  ["experience", "经历"],
                  ["service", "合作方向"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  {label}
                  <textarea
                    aria-label={label}
                    value={edit[key]}
                    rows={2}
                    onChange={(e) =>
                      setEdit({ ...edit, [key]: e.target.value })
                    }
                  />
                </label>
              ))}
              <label>
                代表作
                <select
                  value={edit.featured}
                  onChange={(e) => {
                    const featured = e.target.value;
                    setEdit({
                      ...edit,
                      featured,
                      companion:
                        featured === edit.companion
                          ? undefined
                          : edit.companion,
                    });
                  }}
                >
                  <option value="">隐藏代表作</option>
                  {works.map((i) => (
                    <option value={i.id} key={i.id}>
                      {i.title}
                    </option>
                  ))}
                </select>
              </label>
              {edit.featured && (
                <label>
                  第二张配图
                  <select
                    value={edit.companion ?? "auto"}
                    onChange={(e) =>
                      setEdit({
                        ...edit,
                        companion:
                          e.target.value === "auto"
                            ? undefined
                            : e.target.value,
                      })
                    }
                  >
                    <option value="auto">自动搭配另一篇作品</option>
                    <option value="">仅展示代表作</option>
                    {works
                      .filter((i) => i.id !== edit.featured && i.cover)
                      .map((i) => (
                        <option value={i.id} key={i.id}>
                          {i.title}
                        </option>
                      ))}
                  </select>
                  <small>基础履历使用作品封面配图，点击图片可阅读原作。</small>
                </label>
              )}
              <div className="row">
                {(
                  [
                    ["publicExperience", "公开经历"],
                    ["publicService", "公开合作方向"],
                  ] as const
                ).map(([k, l]) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      checked={edit[k]}
                      onChange={(e) =>
                        setEdit({ ...edit, [k]: e.target.checked })
                      }
                    />
                    {l}
                  </label>
                ))}
              </div>
              <div className="row">
                <button className="btn primary">保存履历</button>
                <button
                  className="btn"
                  type="button"
                  onClick={() => setEdit(null)}
                >
                  取消
                </button>
              </div>
            </form>
          )}
          <div className="tabs">
            {templates.map((t, i) => (
              <button
                key={t}
                aria-pressed={preview === t}
                onClick={() => setPreview(t)}
              >
                {t} · {["免费", "¥39", "¥59"][i]}
              </button>
            ))}
          </div>
          <div className="row">
            <button
              className="btn"
              aria-pressed={compare}
              onClick={() => setCompare(!compare)}
            >
              {compare ? "退出对比" : "对比模板"}
            </button>
            <button
              className="btn primary"
              disabled={owned && applied === preview}
              onClick={() =>
                owned
                  ? change((d) => {
                      d.applied = preview;
                      toast("模板已应用");
                    })
                  : open({
                      type: "pay",
                      product: { kind: "template", template: preview },
                    })
              }
            >
              {owned
                ? applied === preview
                  ? "当前已应用"
                  : "应用模板"
                : "模拟购买模板"}
            </button>
            {applied !== "基础履历" && (
              <button
                className="btn"
                onClick={() => {
                  void change((d) => {
                    d.applied = "基础履历";
                  });
                  setPreview("基础履历");
                }}
              >
                恢复基础版
              </button>
            )}
          </div>
          <p className="hint">
            一次购买，授权当前账号。试穿与切换共用一份资料；模板显示故障可联系编辑部申请退款。
          </p>
        </div>
      )}
      <div className={own && compare ? "resume-compare" : ""}>
        {(own && compare ? templates : [own ? preview : applied]).map((t) => (
          <div key={t} className="resume-preview">
            {own && compare && t === "基础履历" && (
              <small>
                {t} · {c.field}
              </small>
            )}
            <ResumeCard
              c={c}
              style={t}
              works={works}
              data={edit && own ? edit : data}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
