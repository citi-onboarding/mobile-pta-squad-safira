import { useKeptQuery } from "@/shared/hooks";

import { weeklySummaryService } from "../services/weekly-summary-service";

export const WEEKLY_SUMMARY_QUERY_KEY = ["weekly-summary"] as const;

/** The current week from the portal server, or its last copy on the phone. */
export function useWeeklySummary() {
  const { data, ...state } = useKeptQuery(
    WEEKLY_SUMMARY_QUERY_KEY,
    weeklySummaryService.getCurrentWeek,
  );

  return { summary: data, ...state };
}
