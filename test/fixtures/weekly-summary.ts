/**
 * A `GET /painel/semana` response in the shape of the BACK-09 contract
 * (`WeeklySummary` in the back end's `openapi.json`). Tests start from it and
 * override only the fields their scenario is about.
 */

export type WeeklySummaryResponse = {
  semana: { inicio: string; fim: string };
  faturamentoCentavos: number;
  semanaAnterior: { inicio: string; fim: string; faturamentoCentavos: number };
  variacaoPercentual: number | null;
  porVendedor: {
    codigoVendedor: string;
    vendedorNome: string | null;
    faturamentoCentavos: number;
  }[];
  porUf: { uf: string; faturamentoCentavos: number }[];
  clientesEmAtraso: { quantidade: number; vencidoCentavos: number };
  clientesEmRisco: { alto: number; medio: number; calculadoEm: string | null };
  ultimaSincronizacao: { titulosEm: string | null };
};

export function weeklySummaryResponse(
  overrides: Partial<WeeklySummaryResponse> = {},
): WeeklySummaryResponse {
  return {
    semana: { inicio: "2026-11-30", fim: "2026-12-06" },
    faturamentoCentavos: 112500,
    semanaAnterior: {
      inicio: "2026-11-23",
      fim: "2026-11-29",
      faturamentoCentavos: 100000,
    },
    variacaoPercentual: 12.5,
    porVendedor: [
      {
        codigoVendedor: "Patrícia Lima",
        vendedorNome: "Patrícia Lima",
        faturamentoCentavos: 75000,
      },
      {
        codigoVendedor: "Rodrigo Alves",
        vendedorNome: "Rodrigo Alves",
        faturamentoCentavos: 37500,
      },
    ],
    porUf: [{ uf: "PE", faturamentoCentavos: 112500 }],
    clientesEmAtraso: { quantidade: 7, vencidoCentavos: 1250050 },
    clientesEmRisco: {
      alto: 3,
      medio: 4,
      calculadoEm: "2026-11-30T12:00:00.000Z",
    },
    ultimaSincronizacao: { titulosEm: "2026-12-01T11:02:00.000Z" },
    ...overrides,
  };
}

/** The signed-in people of the back end's seed, as `GET /auth/me` answers. */
export const MANAGER = {
  id: "7d3b2c1a-0000-4000-8000-000000000001",
  nome: "Fernanda Cavalcanti",
  papel: "GERENTE",
} as const;

export const SALESPERSON = {
  id: "7d3b2c1a-0000-4000-8000-000000000002",
  nome: "Patrícia Lima",
  papel: "VENDEDOR",
} as const;

export const FINANCE = {
  id: "7d3b2c1a-0000-4000-8000-000000000003",
  nome: "Sérgio Barros",
  papel: "FINANCEIRO",
} as const;

export const ADMINISTRATOR = {
  id: "7d3b2c1a-0000-4000-8000-000000000004",
  nome: "Lucas Moura",
  papel: "ADMINISTRADOR",
} as const;
