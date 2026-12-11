/**
 * A `GET /avisos` response in the shape of the E03 contract (`Notices` in the
 * back end's `openapi.json`, change handle-contract-notices): the seed's two
 * contracts that need notice and one order waiting for finance.
 */

export type NoticeContractResponse = {
  id: string;
  numero: string;
  cliente: { id: string; codigoErp: string; razaoSocial: string };
  inicio: string;
  fim: string;
  avisoPrevioDias: number;
  antecedenciaAvisoDias: number;
  renovacaoAutomatica: boolean;
  temAditivo: boolean;
  dataLimiteAviso: string;
  situacao: "EM_DIA" | "AVISAR" | "PRAZO_DE_AVISO_VENCIDO" | "VENCIDO";
  diasAteDataLimite: number;
  avisoTratadoEm: string | null;
  avisoTratadoPorNome: string | null;
};

export type WaitingOrderResponse = {
  id: string;
  numero: number;
  cliente: { id: string; codigoErp: string; razaoSocial: string };
  vendedor: { id: string; nome: string };
  totalCentavos: number;
  aguardandoDesde: string;
};

export type NoticesResponse = {
  contratos: NoticeContractResponse[];
  pedidos: WaitingOrderResponse[];
};

export const PAST_DEADLINE_ID = "30000000-0000-4000-8000-000000000003";
export const TO_WARN_ID = "30000000-0000-4000-8000-000000000002";

export function pastDeadlineContract(): NoticeContractResponse {
  return {
    id: PAST_DEADLINE_ID,
    numero: "CT-SEED-03",
    cliente: {
      id: "20000000-0000-4000-8000-000000000003",
      codigoErp: "C9003",
      razaoSocial: "Construtora Escarpa S.A.",
    },
    inicio: "2026-03-09",
    fim: "2027-01-04",
    avisoPrevioDias: 30,
    antecedenciaAvisoDias: 30,
    renovacaoAutomatica: false,
    temAditivo: false,
    dataLimiteAviso: "2026-12-05",
    situacao: "PRAZO_DE_AVISO_VENCIDO",
    diasAteDataLimite: -5,
    avisoTratadoEm: null,
    avisoTratadoPorNome: null,
  };
}

export function toWarnContract(): NoticeContractResponse {
  return {
    id: TO_WARN_ID,
    numero: "CT-SEED-02",
    cliente: {
      id: "20000000-0000-4000-8000-000000000002",
      codigoErp: "C9002",
      razaoSocial: "Comercial Exemplo Ltda",
    },
    inicio: "2026-01-19",
    fim: "2027-01-18",
    avisoPrevioDias: 30,
    antecedenciaAvisoDias: 30,
    renovacaoAutomatica: true,
    temAditivo: false,
    dataLimiteAviso: "2026-12-20",
    situacao: "AVISAR",
    diasAteDataLimite: 10,
    avisoTratadoEm: null,
    avisoTratadoPorNome: null,
  };
}

export function waitingOrder(): WaitingOrderResponse {
  return {
    id: "019a0000-0000-7000-8000-000000000301",
    numero: 1042,
    cliente: {
      id: "0f8b3c2a-1d4e-4f5a-8b9c-0d1e2f3a4b5c",
      codigoErp: "C9104",
      razaoSocial: "Delta Construções Ltda",
    },
    vendedor: {
      id: "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e6f",
      nome: "Patrícia Lins",
    },
    totalCentavos: 123_456,
    aguardandoDesde: "2026-12-04T18:00:00.000Z",
  };
}

export function noticesResponse(
  contratos: NoticeContractResponse[] = [
    pastDeadlineContract(),
    toWarnContract(),
  ],
  pedidos: WaitingOrderResponse[] = [waitingOrder()],
): NoticesResponse {
  return { contratos, pedidos };
}

/** A 409 of `POST /contratos/{id}/aviso-tratado`. */
export function noticeConflict(codigo: string) {
  return {
    type: "https://distrilux.dev/problems/notice-already-handled",
    title: "Conflict",
    status: 409,
    detail: "Refused.",
    instance: `/contratos/${PAST_DEADLINE_ID}/aviso-tratado`,
    requestId: "test",
    codigo,
  };
}
