import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { HttpError } from "@/services/http";
import { useKeptQuery } from "@/shared/hooks";

import { contractNoticesService } from "../services/contract-notices-service";
import type { NoticeProblem } from "../types";

export const NOTICES_QUERY_KEY = ["notices"] as const;

const PROBLEMS = new Set<string>(["AVISO_JA_TRATADO", "CONTRATO_SEM_AVISO"]);

/** The refusal by its `codigo`, never by its text; `null` for any other failure. */
export function noticeProblem(error: unknown): NoticeProblem | null {
  if (!(error instanceof HttpError) || error.status !== 409) return null;
  const body = error.body as { codigo?: unknown } | null;
  return typeof body?.codigo === "string" && PROBLEMS.has(body.codigo)
    ? (body.codigo as NoticeProblem)
    : null;
}

/** The notices from the portal server, or their last copy on the phone. */
export function useContractNotices() {
  const { data, ...state } = useKeptQuery(
    NOTICES_QUERY_KEY,
    contractNoticesService.getNotices,
  );

  return { notices: data, ...state };
}

/**
 * Marks a contract notice as handled. After a mark, or a refusal that says the
 * notice changed on the server, the notices are read again.
 */
export function useMarkNoticeHandled() {
  const queryClient = useQueryClient();
  const readAgain = () =>
    queryClient.invalidateQueries({ queryKey: NOTICES_QUERY_KEY });

  return useMutation({
    mutationFn: contractNoticesService.markHandled,
    onSuccess: readAgain,
    onError: (error) => {
      if (noticeProblem(error) !== null) void readAgain();
    },
  });
}

/** The notices tab's title and what a screen reader reads for it. */
export function useNoticesTabLabel() {
  const { data } = useQuery({
    queryKey: NOTICES_QUERY_KEY,
    queryFn: contractNoticesService.getNotices,
  });
  const count = data ? data.contratos.length + data.pedidos.length : 0;

  if (count === 0) return { title: "Avisos", accessibilityLabel: "Avisos" };
  return {
    title: `Avisos (${count})`,
    accessibilityLabel:
      count === 1
        ? "Avisos, 1 aviso pendente"
        : `Avisos, ${count} avisos pendentes`,
  };
}
