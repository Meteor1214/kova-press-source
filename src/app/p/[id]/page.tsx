import { notFound } from "next/navigation";
import { items, getItem } from "@/lib/mock";
import { PostView } from "./post-view";

export function generateStaticParams() {
  return items.filter((i) => i.kind === "post").map((i) => ({ id: i.id }));
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = getItem(id);
  if (!item || item.kind !== "post") notFound();
  return <PostView item={item} />;
}
