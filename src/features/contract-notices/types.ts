/** `GET /avisos` (E03), as the back end's `Notices` publishes it. */

export type NoticeContractStatus =
  "EM_DIA" | "AVISAR" | "PRAZO_DE_AVISO_VENCIDO" | "VENCIDO";

export type NoticeClient = {
  id: string;
  codigoErp: string;
  razaoSocial: string;
};

export type NoticeContract = {
  id: string;
  numero: string;
  cliente: NoticeClient;
  inicio: string;
  fim: string;
  avisoPrevioDias: number;
  antecedenciaAvisoDias: number;
  renovacaoAutomatica: boolean;
  temAditivo: boolean;
  dataLimiteAviso: string;
  situacao: NoticeContractStatus;
  diasAteDataLimite: number;
  avisoTratadoEm: string | null;
  avisoTratadoPorNome: string | null;
};

export type WaitingOrder = {
  id: string;
  numero: number;
  cliente: NoticeClient;
  vendedor: { id: string; nome: string };
  totalCentavos: number;
  aguardandoDesde: string;
};

export type Notices = {
  contratos: NoticeContract[];
  pedidos: WaitingOrder[];
};

/** The `codigo` of a refused mark (409). */
export type NoticeProblem = "AVISO_JA_TRATADO" | "CONTRATO_SEM_AVISO";
