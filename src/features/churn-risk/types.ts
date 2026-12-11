/**
 * `GET /clientes-em-risco`, as published in the S3T05 contract
 * (`ChurnRiskList` and `ChurnRiskListItem` in the back end's `openapi.json`).
 */
export type ChurnRiskList = {
  calculadoEm: string | null;
  segmentos: string[];
  vendedores: { codigoVendedor: string; nome: string | null }[];
  itens: ChurnRiskItem[];
};

/** What the salesperson heard when trying the contact (question 20). */
export type ContactResult =
  | "VAI_VOLTAR_A_COMPRAR"
  | "SEM_INTERESSE"
  | "PROBLEMA_COM_A_DISTRILUX"
  | "SEM_RESPOSTA"
  | "CLIENTE_PERDIDO";

export type ChurnRiskItem = {
  riscoId: string;
  cliente: {
    id: string;
    codigoErp: string;
    razaoSocial: string;
    segmento: string;
  };
  codigoVendedor: string;
  vendedorNome: string | null;
  faixa: "ALTO" | "MEDIO";
  motivoPrincipal: string;
  calculadoEm: string;
  ultimaCompraEm: string | null;
  faturamento12MesesCentavos: number;
  /** `resultado` and `proximaAcao` are `null` on contacts recorded before 08/12. */
  contato: {
    em: string;
    porNome: string;
    resultado: ContactResult | null;
    proximaAcao: string | null;
  } | null;
  prazoContato: string | null;
  contatoAtrasado: boolean;
};
