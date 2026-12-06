"use client";
import Link from "next/link";
import { useState } from "react";
import { catalogue, getItem, pathFor, type Creator } from "@/lib/mock";
import { reader, templates, type Resume, type Template } from "@/lib/demo";
import { change, useDemo } from "./demo-context";
import { useModal } from "./modals";
function ResumeCard({
  c,
  data,
  style,
}: {
  c: Creator;
  data: Resume;
  style: Template;
}) {
  const work = getItem(data.featured),
    open = useModal();
  return (
    <div className={"resume-card layout-" + templates.indexOf(style)}>
      {style === "项目作品集" && work && (
        <img className="resume-cover" src={work.cover} alt="代表作封面" />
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
            {catalogue(c.handle)
              .filter((i) => i.id !== data.featured)
              .slice(0, 2)
              .map((i) => (
                <Link key={i.id} href={pathFor(i)}>
                  <img src={i.cover} alt="" />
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
export function ResumePanel({ c }: { c: Creator }) {
  const { s, toast } = useDemo(),
    open = useModal(),
    own = reader(s) && c.handle === "linusbuild";
  const data =
    c.handle === "linusbuild"
      ? s.resume
      : {
          intro: c.bio,
          experience: catalogue(c.handle)
            .slice(-2)
            .reverse()
            .map((i) => i.date.slice(0, 10) + " · 发表《" + i.title + "》")
            .join("\n"),
          service: c.contact ? c.field + "项目合作" : "",
          featured: catalogue(c.handle)[0].id,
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
                  onChange={(e) =>
                    setEdit({ ...edit, featured: e.target.value })
                  }
                >
                  <option value="">隐藏代表作</option>
                  {catalogue(c.handle).map((i) => (
                    <option value={i.id} key={i.id}>
                      {i.title}
                    </option>
                  ))}
                </select>
              </label>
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
          <ResumeCard
            key={t}
            c={c}
            style={t}
            data={edit && own ? edit : data}
          />
        ))}
      </div>
    </section>
  );
}
