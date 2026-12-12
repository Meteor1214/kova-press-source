import Link from "next/link";
import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import formLight from "./images/form-and-light.webp";
import type { Resume } from "@/lib/demo";
import { pathFor, type Creator, type Item } from "@/lib/mock";
import { Photo } from "./article-body";
import "./resume-story.css";

// The short profile bio remains separate from the author's long-form introduction.
const stories: Record<
  string,
  Pick<Resume, "headline" | "intro" | "coverId" | "occupation" | "city">
> = {
  claireform: {
    coverId: "light",
    occupation: "建筑研究员",
    city: "东京",
    headline: "走慢一点，\n看楼与楼之间的光。",
    intro:
      "在东京做建筑研究，我习惯先绕着一栋楼走一圈。\n\n有时只挪半步，两排窗就恰好框住了远处的桥塔。这些偶遇，都收在《Form & Light》里。",
  },
  owenmetrics: {
    headline: "一张价目表背后，\n是怎样的一门生意？",
    intro:
      "我做增长咨询，最喜欢的环节是坐下来听读者说，他们为什么决定订阅。\n\n在《增长拆解室》，我把读者访谈和后台数字放在一起，看看一篇文章从被读到被订阅，中间发生了什么。",
  },
  promptlab: {
    headline: "写下一句结论，\n也留下回去的路。",
    intro:
      "我和研究团队一起，试着让每一份 AI 摘要都经得起复核。\n\n有时是一句提示词的改动，有时是一次遮住版本名的盲评。《Prompt 厨房》记下了这些小实验。",
  },
  silvergrain: {
    headline: "快门慢下来，\n时间就留在了底片上。",
    intro:
      "我用中画幅相机拍照。最让我着迷的，是冲洗之后把几张印样并排放在一起的那一刻。\n\n在《Silver Grain》，我记录同一张底片在不同曝光下，怎样一点点显出纸面的质感。",
  },
  slowmiles: {
    headline: "住进一座城，\n先走一趟回家的路。",
    intro:
      "我喜欢在同一个街区住上一阵子，早晚沿着同一条路散步。\n\n一段通勤要走多久，哪里能安静工作半天，雨天又能躲在哪处屋檐下。我把这些细节记进《Slow Miles》。",
  },
  noraarchive: {
    headline: "一件旧衣的故事，\n藏在翻过来的袖口。",
    intro:
      "我做面料买手，拿到一件旧外套，总是先看缝份、针脚和磨损的地方。\n\n在《Archive Notes》，我用相近的角度反复拍摄同一处织纹，等它慢慢显出时间的痕迹。",
  },
  tablecraft: {
    headline: "一天的开始，\n是等一团面醒来。",
    intro:
      "我在里斯本的家里做面包。热茶放在手边，我看着面团在一次次折叠后慢慢撑起来。\n\n每次只改一个步骤，把时间、温度和出炉后的切面记在《Wild Crumb》里。",
  },
};

export function storyFor(c: Creator) {
  return stories[c.handle] ?? { headline: c.publication, intro: c.bio };
}

function Colonnade() {
  return (
    <svg
      className="folio-mark"
      viewBox="0 0 44 44"
      fill="none"
      stroke="currentColor"
      aria-hidden
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <path
          key={i}
          d="M2 42V17a13 13 0 0 1 26 0v25"
          transform={"translate(" + i * 3.5 + " 0)"}
        />
      ))}
    </svg>
  );
}

function PortraitCover({
  c,
  data,
  image,
  onRead,
}: {
  c: Creator;
  data: Resume;
  image?: string;
  onRead: () => void;
}) {
  const [first, ...last] = c.name.split(" ");
  const preset = data.coverId === "light";
  const background = preset ? formLight.src : image;
  const occupation = data.occupation?.trim() || c.field;
  const city = data.city?.trim();
  return (
    <header className={"folio-cover" + (preset ? " folio-light" : "")}>
      {background && (
        <div className="folio-landscape" aria-hidden>
          <Photo src={background} loading="eager" />
        </div>
      )}
      <div className="folio-imprint">
        <Colonnade />
        {c.publication}
      </div>
      <div className="folio-identity">
        <h1 className={c.name.length > 11 ? "long-name" : ""}>
          {first} <em>{last.join(" ")}</em>
        </h1>
        <p>
          {occupation}
          <span aria-hidden />
          {city || (data.occupation?.trim() ? c.field : "独立创作者")}
        </p>
      </div>
      <button type="button" className="folio-down" onClick={onRead}>
        <span>
          <ArrowDown size={17} strokeWidth={1.35} aria-hidden />
        </span>
        阅读自述
      </button>
    </header>
  );
}

function WorkPhoto({ item, index }: { item: Item; index: number }) {
  return (
    <Link href={pathFor(item)} aria-label={"阅读《" + item.title + "》"}>
      <figure>
        <div className="memoir-photo">
          <Photo src={item.cover} alt={item.title} />
        </div>
        <figcaption>
          <div className="folio-caption">
            <span>Fig. {String(index).padStart(2, "0")}</span>
            <time dateTime={item.date}>
              {item.date.slice(0, 10).replaceAll("-", " / ")}
            </time>
          </div>
          <div className="folio-title">
            {item.title}
            <ArrowUpRight strokeWidth={1.3} size={23} aria-hidden />
          </div>
        </figcaption>
      </figure>
    </Link>
  );
}

export function ResumeStory({
  c,
  data,
  works,
  featured,
}: {
  c: Creator;
  data: Resume;
  works: Item[];
  featured?: Item;
}) {
  const story = useRef<HTMLElement>(null);
  const coverWork = data.coverId
    ? works.find((item) => item.id === data.coverId)
    : featured;
  const companion =
    featured &&
    works.find(
      (item) =>
        item.id !== featured.id &&
        item.cover &&
        (data.companion === undefined || item.id === data.companion),
    );
  const history = data.publicExperience
    ? data.experience
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];
  const service = data.publicService && data.service.trim();
  return (
    <article className="memoir" aria-label={c.name + " 的个人履历"}>
      <PortraitCover
        c={c}
        data={data}
        image={coverWork?.cover}
        onRead={() => {
          story.current?.focus({ preventScroll: true });
          story.current?.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
              .matches
              ? "instant"
              : "smooth",
          });
        }}
      />
      <div className="folio-pages">
        <section
          className="memoir-opening"
          ref={story}
          tabIndex={-1}
          aria-label="作者自述"
        >
          <h2>{data.headline?.trim() || c.publication}</h2>
          <div className="memoir-copy">
            {data.intro
              .trim()
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((part, i) => (
                <p key={i}>{part}</p>
              ))}
            {featured && (
              <Link className="memoir-read" href={pathFor(featured)}>
                阅读代表作《{featured.title}》
                <ArrowUpRight size={17} strokeWidth={1.4} aria-hidden />
              </Link>
            )}
          </div>
        </section>
        {featured?.cover && (
          <section className="folio-works">
            <h3>
              作品选 <em lang="en">Selected Works</em>
            </h3>
            <div className="memoir-photos">
              <WorkPhoto item={featured} index={1} />
              {companion && <WorkPhoto item={companion} index={2} />}
            </div>
          </section>
        )}
        {history.length > 0 && (
          <section className="memoir-details">
            <h3>
              {c.handle === "linusbuild" ? "个人经历" : "创作经历"}{" "}
              <em lang="en">Chronology</em>
            </h3>
            <ul>
              {history.map((line, i) => {
                const split = line.indexOf(" · ");
                return (
                  <li key={i}>
                    {split > 0 && <span>{line.slice(0, split)}</span>}
                    <p>{split > 0 ? line.slice(split + 3) : line}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {service && (
          <section className="memoir-details">
            <h3>
              合作方向 <em lang="en">Collaboration</em>
            </h3>
            <p>{service}</p>
          </section>
        )}
      </div>
    </article>
  );
}
