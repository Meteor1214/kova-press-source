import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { items, getItem } from "@/lib/mock";
import { FeedCard } from "@/components/feed-card";
import { RightRail } from "@/components/right-rail";

export function generateStaticParams() {
  return items.filter((i) => i.kind === "note").map((i) => ({ id: i.id }));
}

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getItem(id);
  if (!item || item.kind !== "note") notFound();

  return (
    <main className="flex items-start gap-8">
      <div className="min-w-0 flex-1">
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-muted hover:text-text"
          >
            <ArrowLeft size={14} /> 返回广场
          </Link>
        </div>
        <FeedCard item={item} />
        <div className="card-elevated rounded-2xl p-6 text-center">
          <div className="text-xs text-muted">
            {item.likes} 点赞 · {item.comments} 评论 · {item.restacks} 转发 · 发布于 {item.date}
          </div>
          <div className="mt-6 font-semibold">成为第一个回应这条视觉笔记的读者</div>
          <div className="mt-1 text-xs text-muted">登录后即可参与讨论或一键分享赚佣金</div>
        </div>
      </div>
      <RightRail />
    </main>
  );
}
