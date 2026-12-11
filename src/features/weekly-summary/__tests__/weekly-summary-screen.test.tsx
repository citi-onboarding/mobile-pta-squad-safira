import { weeklySummaryResponse } from "@test/fixtures/weekly-summary";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  callsTo,
  mockRoutes,
  networkFailure,
  pending,
  type RouteAnswer,
} from "@test/mocks/http-routes";
import {
  act,
  renderWithProviders,
  screen,
  userEvent,
  waitFor,
} from "@test/render";

import { WeeklySummaryScreen } from "../components/weekly-summary-screen";

const fetchMock = mockFetch();

const openRisk = jest.fn();

// Intl separates the currency symbol with a no-break space; the tests write
// amounts as people read them.
const visible = (text: string) => text.replace(/ /g, " ");
const normalizer = (text: string) => visible(text).trim();

function text(value: string) {
  return screen.getByText(value, { normalizer });
}

function queryText(value: string) {
  return screen.queryByText(value, { normalizer });
}

function findText(value: string) {
  return screen.findByText(value, { normalizer });
}

function answerSummary(...answers: RouteAnswer[]) {
  mockRoutes(fetchMock, { "GET /painel/semana": answers });
}

async function showSummary(...answers: RouteAnswer[]) {
  answerSummary(...answers);
  await renderWithProviders(<WeeklySummaryScreen onOpenRisk={openRisk} />);
  await findText("Vendas da semana · 30/11 a 06/12");
}

async function pullToRefresh() {
  const { refreshControl } = screen.getByTestId("weekly-summary-scroll").props;
  await act(async () => {
    refreshControl.props.onRefresh();
  });
}

describe("WeeklySummaryScreen", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("asks the portal server for the current week once", async () => {
    await showSummary(jsonResponse(weeklySummaryResponse()));

    expect(text("Esta semana")).toBeOnTheScreen();
    expect(callsTo(fetchMock, "GET /painel/semana")).toHaveLength(1);
  });

  describe("sales of the week", () => {
    it("shows the week, the sales, and the growth", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()));

      expect(text("R$ 1.125,00")).toBeOnTheScreen();
      expect(
        text("▲ 12,5% vs semana anterior (R$ 1.000,00)"),
      ).toBeOnTheScreen();
    });

    it("shows the gauge of this week against the previous one", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()));

      expect(
        screen.getByLabelText("Vendas da semana comparadas à semana anterior"),
      ).toBeOnTheScreen();
    });

    it("says the growth out loud, not only with the arrow", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()));

      expect(
        screen.getByLabelText(
          "alta de 12,5% vs semana anterior (R$ 1.000,00)",
          {
            normalizer,
          },
        ),
      ).toBeOnTheScreen();
    });

    it("shows a fall with the down arrow", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            vendasCentavos: 200,
            semanaAnterior: {
              inicio: "2026-11-23",
              fim: "2026-11-29",
              vendasCentavos: 300,
            },
            variacaoPercentual: -33.3,
          }),
        ),
      );

      expect(text("▼ 33,3% vs semana anterior (R$ 3,00)")).toBeOnTheScreen();
      expect(
        screen.getByLabelText("queda de 33,3% vs semana anterior (R$ 3,00)", {
          normalizer,
        }),
      ).toBeOnTheScreen();
    });

    it("shows no arrow when the sales did not change", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            vendasCentavos: 100000,
            variacaoPercentual: 0,
          }),
        ),
      );

      expect(text("0,0% vs semana anterior (R$ 1.000,00)")).toBeOnTheScreen();
    });

    it("shows no arrow when the change rounds to zero", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            vendasCentavos: 100040,
            variacaoPercentual: 0.04,
          }),
        ),
      );

      expect(text("0,0% vs semana anterior (R$ 1.000,00)")).toBeOnTheScreen();
      expect(
        screen.getByLabelText(
          "sem variação, 0,0% vs semana anterior (R$ 1.000,00)",
          { normalizer },
        ),
      ).toBeOnTheScreen();
    });

    it("explains when the previous week had no sales", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            semanaAnterior: {
              inicio: "2026-11-23",
              fim: "2026-11-29",
              vendasCentavos: 0,
            },
            variacaoPercentual: null,
          }),
        ),
      );

      expect(
        text("Sem vendas na semana anterior para comparar."),
      ).toBeOnTheScreen();
    });

    it("explains why a negative previous week cannot be compared", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            semanaAnterior: {
              inicio: "2026-11-23",
              fim: "2026-11-29",
              vendasCentavos: -10000,
            },
            variacaoPercentual: null,
          }),
        ),
      );

      expect(
        text(
          "Comparação indisponível: saldo de vendas negativo na semana anterior.",
        ),
      ).toBeOnTheScreen();
    });
  });

  describe("overdue clients", () => {
    it("shows how many clients are overdue and how much", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()));

      expect(text("Clientes em atraso")).toBeOnTheScreen();
      expect(text("7")).toBeOnTheScreen();
      expect(text("R$ 12.500,50 vencidos")).toBeOnTheScreen();
    });

    it("shows zero when no client is overdue", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            clientesEmAtraso: { quantidade: 0, vencidoCentavos: 0 },
          }),
        ),
      );

      expect(text("0")).toBeOnTheScreen();
      expect(text("R$ 0,00 vencidos")).toBeOnTheScreen();
    });
  });

  describe("clients at churn risk", () => {
    it("shows the high and medium counts and when they were calculated", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()));

      expect(text("Clientes em risco")).toBeOnTheScreen();
      expect(text("3 alto · 4 médio")).toBeOnTheScreen();
      expect(text("Calculado em 30/11/2026")).toBeOnTheScreen();
      expect(text("Toque para ver o motivo de cada um")).toBeOnTheScreen();
    });

    it("opens the risk tab when touched", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()));

      await userEvent.press(
        screen.getByRole("button", { name: /^Clientes em risco/ }),
      );

      expect(openRisk).toHaveBeenCalledTimes(1);
    });

    it("says the risk was never calculated instead of showing zeros", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            clientesEmRisco: { alto: 0, medio: 0, calculadoEm: null },
          }),
        ),
      );

      expect(text("O risco ainda não foi calculado.")).toBeOnTheScreen();
      expect(queryText("0 alto · 0 médio")).toBeNull();
    });
  });

  describe("sales by salesperson", () => {
    it("lists first names and amounts, largest first, with proportional bars", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            porVendedor: [
              {
                codigoVendedor: "Patrícia Lima",
                vendedorNome: "Patrícia Lima",
                vendasCentavos: 500000,
              },
              {
                codigoVendedor: "Rodrigo Alves",
                vendedorNome: "Rodrigo Alves",
                vendasCentavos: 250000,
              },
            ],
          }),
        ),
      );

      expect(text("Por vendedor")).toBeOnTheScreen();
      const rows = screen.getAllByTestId("salesperson-row");
      expect(rows).toHaveLength(2);
      expect(rows[0]).toHaveTextContent(/Patrícia/);
      expect(rows[0]).toHaveTextContent(/R\$\s5\.000,00/);
      expect(rows[1]).toHaveTextContent(/Rodrigo/);
      expect(rows[1]).toHaveTextContent(/R\$\s2\.500,00/);
      expect(queryText("Patrícia Lima")).toBeNull();

      const bars = screen.getAllByTestId("salesperson-bar");
      expect(bars[0]).toHaveStyle({ width: "100%" });
      expect(bars[1]).toHaveStyle({ width: "50%" });
    });

    it("draws an empty bar for negative sales", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            porVendedor: [
              {
                codigoVendedor: "Patrícia Lima",
                vendedorNome: "Patrícia Lima",
                vendasCentavos: 100000,
              },
              {
                codigoVendedor: "Rodrigo Alves",
                vendedorNome: "Rodrigo Alves",
                vendasCentavos: -20000,
              },
            ],
          }),
        ),
      );

      const bars = screen.getAllByTestId("salesperson-bar");
      expect(bars[0]).toHaveStyle({ width: "100%" });
      expect(bars[1]).toHaveStyle({ width: "0%" });
    });

    it("names a salesperson without an active user", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            porVendedor: [
              {
                codigoVendedor: "Marcos Antigo",
                vendedorNome: null,
                vendasCentavos: 112500,
              },
            ],
          }),
        ),
      );

      expect(text("Sem vendedor ativo")).toBeOnTheScreen();
    });

    it("explains a week without sales", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({
            vendasCentavos: 0,
            variacaoPercentual: -100,
            porVendedor: [],
            porUf: [],
          }),
        ),
      );

      expect(text("Nenhuma venda nesta semana.")).toBeOnTheScreen();
    });
  });

  describe("freshness of the data", () => {
    it("shows the time of the last ERP sync", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()));

      expect(text("Dados do ERP de 01/12/2026 08:02")).toBeOnTheScreen();
    });

    it("says when the ERP was never synced", async () => {
      await showSummary(
        jsonResponse(
          weeklySummaryResponse({ ultimaSincronizacao: { titulosEm: null } }),
        ),
      );

      expect(text("Dados do ERP ainda não sincronizados.")).toBeOnTheScreen();
    });

    it("shows when the numbers were fetched from the portal server", async () => {
      jest
        .spyOn(Date, "now")
        .mockReturnValue(Date.parse("2026-12-01T12:41:00.000Z"));

      await showSummary(jsonResponse(weeklySummaryResponse()));

      expect(
        text("↓ Puxe para atualizar · atualizado às 09:41"),
      ).toBeOnTheScreen();
    });
  });

  describe("pull to refresh", () => {
    it("fetches the week again and shows the new numbers and time", async () => {
      const now = jest
        .spyOn(Date, "now")
        .mockReturnValue(Date.parse("2026-12-01T12:41:00.000Z"));
      await showSummary(
        jsonResponse(weeklySummaryResponse()),
        jsonResponse(weeklySummaryResponse({ vendasCentavos: 200000 })),
      );

      now.mockReturnValue(Date.parse("2026-12-01T12:45:00.000Z"));
      await pullToRefresh();

      expect(await findText("R$ 2.000,00")).toBeOnTheScreen();
      expect(
        text("↓ Puxe para atualizar · atualizado às 09:45"),
      ).toBeOnTheScreen();
      expect(callsTo(fetchMock, "GET /painel/semana")).toHaveLength(2);
    });

    it("keeps the numbers on screen while the refresh runs", async () => {
      await showSummary(jsonResponse(weeklySummaryResponse()), pending());

      await pullToRefresh();

      expect(text("R$ 1.125,00")).toBeOnTheScreen();
      expect(queryText("Buscando no servidor do portal…")).toBeNull();
    });

    it("keeps the numbers and says the refresh failed", async () => {
      await showSummary(
        jsonResponse(weeklySummaryResponse()),
        jsonResponse(null, { status: 500 }),
      );

      await pullToRefresh();

      expect(
        await findText("Não foi possível atualizar os números."),
      ).toBeOnTheScreen();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Não foi possível atualizar os números.",
      );
      expect(text("R$ 1.125,00")).toBeOnTheScreen();
    });
  });

  describe("without connection", () => {
    it("keeps the numbers and says when they were fetched", async () => {
      const now = jest
        .spyOn(Date, "now")
        .mockReturnValue(Date.parse("2026-12-08T12:30:00.000Z"));
      await showSummary(
        jsonResponse(weeklySummaryResponse()),
        networkFailure(),
      );

      now.mockReturnValue(Date.parse("2026-12-08T13:00:00.000Z"));
      await pullToRefresh();

      expect(
        await findText(
          "Sem conexão. Mostrando os números de 08/12/2026 09:30.",
        ),
      ).toBeOnTheScreen();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Sem conexão. Mostrando os números de 08/12/2026 09:30.",
      );
      expect(text("R$ 1.125,00")).toBeOnTheScreen();
      expect(queryText("Não foi possível atualizar os números.")).toBeNull();
    });
  });

  describe("states", () => {
    it("shows that it is fetching from the portal server", async () => {
      answerSummary(pending());

      await renderWithProviders(<WeeklySummaryScreen onOpenRisk={openRisk} />);

      expect(
        await findText("Buscando no servidor do portal…"),
      ).toBeOnTheScreen();
    });

    it("reports a server error and fetches again on retry", async () => {
      answerSummary(
        jsonResponse(null, { status: 500 }),
        jsonResponse(weeklySummaryResponse()),
      );
      await renderWithProviders(<WeeklySummaryScreen onOpenRisk={openRisk} />);

      expect(
        await findText("Não foi possível carregar os números da semana."),
      ).toBeOnTheScreen();

      await userEvent.press(
        screen.getByRole("button", { name: "Tentar de novo" }),
      );

      expect(await findText("R$ 1.125,00")).toBeOnTheScreen();
    });

    it("shows only the connection message when offline", async () => {
      answerSummary(networkFailure());

      await renderWithProviders(<WeeklySummaryScreen onOpenRisk={openRisk} />);

      expect(
        await findText(
          "Erro ao conectar. Confira a conexão e tente novamente.",
        ),
      ).toBeOnTheScreen();
      expect(
        screen.getByRole("button", { name: "Tentar de novo" }),
      ).toBeOnTheScreen();
      expect(queryText("Vendas da semana · 30/11 a 06/12")).toBeNull();
    });

    it("denies access without showing any number", async () => {
      answerSummary(jsonResponse(null, { status: 403 }));

      await renderWithProviders(<WeeklySummaryScreen onOpenRisk={openRisk} />);

      expect(await findText("Acesso só para a gerência.")).toBeOnTheScreen();
      await waitFor(() =>
        expect(queryText("Vendas da semana · 30/11 a 06/12")).toBeNull(),
      );
    });
  });
});
