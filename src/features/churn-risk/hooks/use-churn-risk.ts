import { useKeptQuery } from "@/shared/hooks";

import { churnRiskService } from "../services/churn-risk-service";

export const CHURN_RISK_QUERY_KEY = ["churn-risk"] as const;

/** The clients at risk from the portal server, or their last copy on the phone. */
export function useChurnRisk() {
  const { data, ...state } = useKeptQuery(
    CHURN_RISK_QUERY_KEY,
    churnRiskService.getList,
  );

  return { list: data, ...state };
}
