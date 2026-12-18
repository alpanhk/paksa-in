import { Studio } from "@/components/studio";
import { loadProfile } from "@/lib/profiles";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return <Studio initial={await loadProfile()} vision={Boolean(process.env.OPENAI_API_KEY)} />;
}
