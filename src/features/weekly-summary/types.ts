/**
 * `GET /painel/semana`, as published in the BACK-09 contract and renamed to
 * sales by `report-weekly-sales` (question 16: sales are the orders placed).
 * Amounts in cents.
 */
export type WeeklySummary = {
  semana: { inicio: string; fim: string };
  vendasCentavos: number;
  semanaAnterior: { inicio: string; fim: string; vendasCentavos: number };
  variacaoPercentual: number | null;
  porVendedor: SalespersonSales[];
  porUf: { uf: string; vendasCentavos: number }[];
  clientesEmAtraso: { quantidade: number; vencidoCentavos: number };
  clientesEmRisco: { alto: number; medio: number; calculadoEm: string | null };
  ultimaSincronizacao: { titulosEm: string | null };
};

export type SalespersonSales = {
  codigoVendedor: string;
  vendedorNome: string | null;
  vendasCentavos: number;
};
