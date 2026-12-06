import { notFound } from "next/navigation";
import { items, getItem } from "@/lib/mock";
import { LocalWork, PostView } from "../../p/[id]/post-view";
export function generateStaticParams() {
  return [
    ...items.filter((i) => i.kind === "note").map((i) => ({ id: i.id })),
    { id: "local" },
  ];
}
export default async function NotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (id === "local") return <LocalWork kind="note" />;
  const item = getItem(id);
  if (!item || item.kind !== "note") notFound();
  return <PostView item={item} />;
}
