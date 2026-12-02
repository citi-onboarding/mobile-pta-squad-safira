/** `GET /painel/semana`, as published in the BACK-09 contract. Amounts in cents. */
export type WeeklySummary = {
  semana: { inicio: string; fim: string };
  faturamentoCentavos: number;
  semanaAnterior: { inicio: string; fim: string; faturamentoCentavos: number };
  variacaoPercentual: number | null;
  porVendedor: SalespersonRevenue[];
  porUf: { uf: string; faturamentoCentavos: number }[];
  clientesEmAtraso: { quantidade: number; vencidoCentavos: number };
  clientesEmRisco: { alto: number; medio: number; calculadoEm: string | null };
  ultimaSincronizacao: { titulosEm: string | null };
};

export type SalespersonRevenue = {
  codigoVendedor: string;
  vendedorNome: string | null;
  faturamentoCentavos: number;
};
