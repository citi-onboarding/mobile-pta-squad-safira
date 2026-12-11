/**
 * A `GET /clientes-em-risco` response in the shape of the S3T05 contract
 * (`ChurnRiskList` in the back end's `openapi.json`), with the two clients at
 * risk of the back end's seed: C9001 high and C9005 medium.
 */

export type ContactResult =
  | "VAI_VOLTAR_A_COMPRAR"
  | "SEM_INTERESSE"
  | "PROBLEMA_COM_A_DISTRILUX"
  | "SEM_RESPOSTA"
  | "CLIENTE_PERDIDO";

export type ChurnRiskItemResponse = {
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
  contato: {
    em: string;
    porNome: string;
    resultado: ContactResult | null;
    proximaAcao: string | null;
  } | null;
  prazoContato: string | null;
  contatoAtrasado: boolean;
};

export type ChurnRiskListResponse = {
  calculadoEm: string | null;
  segmentos: string[];
  vendedores: { codigoVendedor: string; nome: string | null }[];
  itens: ChurnRiskItemResponse[];
};

export const CALCULATED_AT = "2026-12-07T09:00:00.000Z";

export function highRiskItem(
  overrides: Partial<ChurnRiskItemResponse> = {},
): ChurnRiskItemResponse {
  return {
    riscoId: "0c6f4f0e-0000-4000-8000-000000000001",
    cliente: {
      id: "5a1e9c2b-0000-4000-8000-000000000001",
      codigoErp: "C9001",
      razaoSocial: "Construtora Exemplo Ltda",
      segmento: "Construtora",
    },
    codigoVendedor: "Patrícia Lins",
    vendedorNome: "Patrícia",
    faixa: "ALTO",
    motivoPrincipal: "Está há 75 dias sem comprar.",
    calculadoEm: CALCULATED_AT,
    ultimaCompraEm: "2026-09-24",
    faturamento12MesesCentavos: 4_350_000,
    contato: null,
    prazoContato: "2026-12-14",
    contatoAtrasado: false,
    ...overrides,
  };
}

export function mediumRiskItem(
  overrides: Partial<ChurnRiskItemResponse> = {},
): ChurnRiskItemResponse {
  return {
    riscoId: "0c6f4f0e-0000-4000-8000-000000000005",
    cliente: {
      id: "5a1e9c2b-0000-4000-8000-000000000005",
      codigoErp: "C9005",
      razaoSocial: "Elétrica Exemplo Ltda",
      segmento: "Revenda",
    },
    codigoVendedor: "Patrícia Lins",
    vendedorNome: "Patrícia",
    faixa: "MEDIO",
    motivoPrincipal: "Comprou 40% menos nos últimos 3 meses.",
    calculadoEm: CALCULATED_AT,
    ultimaCompraEm: "2026-11-20",
    faturamento12MesesCentavos: 1_980_000,
    contato: null,
    prazoContato: null,
    contatoAtrasado: false,
    ...overrides,
  };
}

export function churnRiskResponse(
  overrides: Partial<ChurnRiskListResponse> = {},
): ChurnRiskListResponse {
  return {
    calculadoEm: CALCULATED_AT,
    segmentos: ["Construtora", "Revenda"],
    vendedores: [{ codigoVendedor: "Patrícia Lins", nome: "Patrícia" }],
    itens: [highRiskItem(), mediumRiskItem()],
    ...overrides,
  };
}
