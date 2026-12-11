import { httpClient } from "@/services/http";

import type { Notices } from "../types";

/**
 * The notices of the sales manager (E03): the contracts that need notice and
 * the orders waiting for finance for more than one business day. The portal
 * reads the same list, so a notice marked here is handled there too.
 */
export const contractNoticesService = {
  getNotices(): Promise<Notices> {
    return httpClient.get<Notices>("/avisos");
  },

  markHandled(contractId: string): Promise<unknown> {
    return httpClient.post<unknown>(
      `/contratos/${encodeURIComponent(contractId)}/aviso-tratado`,
    );
  },
};
