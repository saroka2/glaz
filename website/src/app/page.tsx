import { HomeShell } from "@/components/HomeShell";
import { getSiteContent } from "@/lib/cms";

export default async function HomePage() {
  const content = await getSiteContent();
  return <HomeShell content={content} />;
}
