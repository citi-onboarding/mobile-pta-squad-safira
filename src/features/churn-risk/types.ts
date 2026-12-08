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
  contato: { em: string; porNome: string } | null;
  prazoContato: string | null;
  contatoAtrasado: boolean;
};
