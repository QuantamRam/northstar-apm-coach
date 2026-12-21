import { DashboardClient } from "@/components/DashboardClient";
import { getAllPublicPrompts } from "@/data/prompts-server";

export default function DashboardPage() {
  return <DashboardClient totalPrompts={getAllPublicPrompts().length} />;
}
