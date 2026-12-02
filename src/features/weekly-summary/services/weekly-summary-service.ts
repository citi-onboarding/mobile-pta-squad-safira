import { httpClient } from "@/services/http";

import type { WeeklySummary } from "../types";

/**
 * The weekly sales summary of the portal back end (BACK-09). With no date, the
 * server picks the week that contains today in Recife. The app never reaches
 * the ERP (RN-14).
 */
export const weeklySummaryService = {
  getCurrentWeek(): Promise<WeeklySummary> {
    return httpClient.get<WeeklySummary>("/painel/semana");
  },
};
