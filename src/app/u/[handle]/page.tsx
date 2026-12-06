import { creators, getCreator } from "@/lib/mock";
import { ProfileView } from "./profile-view";

export function generateStaticParams() {
  return creators.map((c) => ({ handle: c.handle }));
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  return <ProfileView handle={getCreator(handle).handle} />;
}
