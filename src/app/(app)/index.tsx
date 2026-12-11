import { router } from "expo-router";

import { WeeklySummaryScreen } from "@/features/weekly-summary";

export default function WeeklySummaryRoute() {
  return <WeeklySummaryScreen onOpenRisk={() => router.navigate("/risco")} />;
}
