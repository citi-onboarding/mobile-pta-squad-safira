import { httpClient } from "@/services/http";

import type { ChurnRiskList } from "../types";

/**
 * The clients at high and medium churn risk of the latest calculation (S3T05).
 * The sales manager sees every portfolio, so the app sends no filter. The app
 * never reaches the ERP (RN-14).
 */
export const churnRiskService = {
  getList(): Promise<ChurnRiskList> {
    return httpClient.get<ChurnRiskList>("/clientes-em-risco");
  },
};
