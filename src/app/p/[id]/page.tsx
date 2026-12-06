import { notFound } from "next/navigation";
import { items, getItem } from "@/lib/mock";
import { LocalWork, PostView } from "./post-view";

export function generateStaticParams() {
  return [
    ...items.filter((i) => i.kind === "post").map((i) => ({ id: i.id })),
    { id: "local" },
  ];
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (id === "local") return <LocalWork kind="post" />;
  const item = getItem(id);
  if (!item || item.kind !== "post") notFound();
  return <PostView item={item} />;
}
