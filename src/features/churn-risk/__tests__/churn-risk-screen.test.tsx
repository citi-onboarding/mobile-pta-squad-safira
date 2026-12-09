import {
  churnRiskResponse,
  highRiskItem,
  mediumRiskItem,
} from "@test/fixtures/churn-risk";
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

import { ChurnRiskScreen } from "../components/churn-risk-screen";

const fetchMock = mockFetch();

const OFFLINE_TEXT = "Erro ao conectar. Confira a conexão e tente novamente.";

function answerList(...answers: RouteAnswer[]) {
  mockRoutes(fetchMock, { "GET /clientes-em-risco": answers });
}

async function showList(...answers: RouteAnswer[]) {
  answerList(...answers);
  await renderWithProviders(<ChurnRiskScreen />);
  await screen.findByText("Construtora Exemplo Ltda");
}

async function pullToRefresh() {
  const { refreshControl } = screen.getByTestId("churn-risk-scroll").props;
  await act(async () => {
    refreshControl.props.onRefresh();
  });
}

function setNow(iso: string) {
  return jest.spyOn(Date, "now").mockReturnValue(Date.parse(iso));
}

describe("ChurnRiskScreen", () => {
  beforeEach(() => {
    setNow("2026-12-08T12:00:00.000Z");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("asks the portal server for the clients at risk once", async () => {
    await showList(jsonResponse(churnRiskResponse()));

    expect(screen.getByText("Clientes em risco")).toBeOnTheScreen();
    expect(callsTo(fetchMock, "GET /clientes-em-risco")).toHaveLength(1);
  });

  describe("clients at risk", () => {
    it("shows each client with band, salesperson, last purchase, and reason, in the server's order", async () => {
      await showList(jsonResponse(churnRiskResponse()));

      const names = screen
        .getAllByTestId("churn-risk-client")
        .map((entry) => entry.props.accessibilityLabel as string);
      expect(names).toHaveLength(2);
      expect(names[0]).toContain("Construtora Exemplo Ltda");
      expect(names[1]).toContain("Elétrica Exemplo Ltda");

      expect(screen.getByText("Alto")).toBeOnTheScreen();
      expect(screen.getByText("Médio")).toBeOnTheScreen();
      expect(
        screen.getByText("Patrícia · última compra em 24/09/2026"),
      ).toBeOnTheScreen();
      expect(
        screen.getByText("Está há 75 dias sem comprar."),
      ).toBeOnTheScreen();
      expect(screen.getByText("Elétrica Exemplo Ltda")).toBeOnTheScreen();
      expect(
        screen.getByText("Comprou 40% menos nos últimos 3 meses."),
      ).toBeOnTheScreen();
    });

    it("takes the salesperson from the ERP name when there is no portal user", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({
            itens: [
              highRiskItem({
                codigoVendedor: "Rodrigo Alves",
                vendedorNome: null,
              }),
            ],
          }),
        ),
      );

      expect(
        screen.getByText("Rodrigo · última compra em 24/09/2026"),
      ).toBeOnTheScreen();
    });

    it("says when the client has no purchase on record", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({
            itens: [highRiskItem({ ultimaCompraEm: null })],
          }),
        ),
      );

      expect(
        screen.getByText("Patrícia · sem compra registrada"),
      ).toBeOnTheScreen();
    });

    it("marks only the clients whose contact is overdue", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({
            itens: [highRiskItem({ contatoAtrasado: true }), mediumRiskItem()],
          }),
        ),
      );

      expect(screen.getAllByText("Contato atrasado")).toHaveLength(1);
    });

    it("shows the recorded contact and its result", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({
            itens: [
              highRiskItem({
                contato: {
                  em: "2026-12-08T13:00:00.000Z",
                  porNome: "Patrícia Lins",
                  resultado: "VAI_VOLTAR_A_COMPRAR",
                  proximaAcao: "Ligar de novo na sexta.",
                },
              }),
            ],
          }),
        ),
      );

      expect(
        screen.getByText("Contato em 08/12: Vai voltar a comprar"),
      ).toBeOnTheScreen();
    });

    it("shows no contact line for a contact recorded before results existed", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({
            itens: [
              highRiskItem({
                contato: {
                  em: "2026-12-05T13:00:00.000Z",
                  porNome: "Fernanda Cavalcanti",
                  resultado: null,
                  proximaAcao: null,
                },
              }),
            ],
          }),
        ),
      );

      expect(screen.queryByText(/^Contato em/)).toBeNull();
    });

    it("reads each client as one sentence to a screen reader", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({
            itens: [highRiskItem({ contatoAtrasado: true })],
          }),
        ),
      );

      expect(
        screen.getByLabelText(
          "Risco alto. Construtora Exemplo Ltda. Patrícia · última compra em 24/09/2026. Está há 75 dias sem comprar. Contato atrasado.",
        ),
      ).toBeOnTheScreen();
    });
  });

  describe("calculation date", () => {
    it("shows when the risk was calculated", async () => {
      await showList(jsonResponse(churnRiskResponse()));

      expect(screen.getByText("Calculado em 07/12/2026")).toBeOnTheScreen();
    });

    it("warns when the calculation is more than 7 days old", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({ calculadoEm: "2026-11-30T09:00:00.000Z" }),
        ),
      );

      expect(
        screen.getByText(
          "O cálculo desta semana não rodou. Mostrando o de 30/11/2026.",
        ),
      ).toBeOnTheScreen();
      expect(screen.queryByText("Calculado em 30/11/2026")).toBeNull();
    });

    it("keeps the plain date at exactly 7 days", async () => {
      await showList(
        jsonResponse(
          churnRiskResponse({ calculadoEm: "2026-12-01T12:00:00.000Z" }),
        ),
      );

      expect(screen.getByText("Calculado em 01/12/2026")).toBeOnTheScreen();
    });

    it("says the risk was never calculated and lists no client", async () => {
      answerList(
        jsonResponse(churnRiskResponse({ calculadoEm: null, itens: [] })),
      );
      await renderWithProviders(<ChurnRiskScreen />);

      expect(
        await screen.findByText("O risco ainda não foi calculado."),
      ).toBeOnTheScreen();
      expect(screen.queryByText(/Calculado em/)).toBeNull();
    });

    it("says no client is at high or medium risk", async () => {
      answerList(jsonResponse(churnRiskResponse({ itens: [] })));
      await renderWithProviders(<ChurnRiskScreen />);

      expect(
        await screen.findByText("Nenhum cliente em risco alto ou médio."),
      ).toBeOnTheScreen();
      expect(screen.getByText("Calculado em 07/12/2026")).toBeOnTheScreen();
    });
  });

  describe("pull to refresh", () => {
    it("fetches the list again and shows the new clients and time", async () => {
      const now = setNow("2026-12-08T12:41:00.000Z");
      await showList(
        jsonResponse(churnRiskResponse({ itens: [highRiskItem()] })),
        jsonResponse(churnRiskResponse()),
      );
      expect(
        screen.getByText("↓ Puxe para atualizar · atualizado às 09:41"),
      ).toBeOnTheScreen();

      now.mockReturnValue(Date.parse("2026-12-08T12:45:00.000Z"));
      await pullToRefresh();

      expect(
        await screen.findByText("Elétrica Exemplo Ltda"),
      ).toBeOnTheScreen();
      expect(
        screen.getByText("↓ Puxe para atualizar · atualizado às 09:45"),
      ).toBeOnTheScreen();
      expect(callsTo(fetchMock, "GET /clientes-em-risco")).toHaveLength(2);
    });

    it("keeps the list and says the refresh failed", async () => {
      await showList(
        jsonResponse(churnRiskResponse()),
        jsonResponse(null, { status: 500 }),
      );

      await pullToRefresh();

      expect(
        await screen.findByText("Não foi possível atualizar os números."),
      ).toBeOnTheScreen();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Não foi possível atualizar os números.",
      );
      expect(screen.getByText("Construtora Exemplo Ltda")).toBeOnTheScreen();
    });
  });

  describe("without connection", () => {
    it("keeps the list and says when it was fetched", async () => {
      const now = setNow("2026-12-08T12:30:00.000Z");
      await showList(jsonResponse(churnRiskResponse()), networkFailure());

      now.mockReturnValue(Date.parse("2026-12-08T13:00:00.000Z"));
      await pullToRefresh();

      expect(
        await screen.findByText(
          "Sem conexão. Mostrando os números de 08/12/2026 09:30.",
        ),
      ).toBeOnTheScreen();
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Sem conexão. Mostrando os números de 08/12/2026 09:30.",
      );
      expect(screen.getByText("Construtora Exemplo Ltda")).toBeOnTheScreen();
      expect(
        screen.queryByText("Não foi possível atualizar os números."),
      ).toBeNull();
    });

    it("shows only the connection message when nothing is kept", async () => {
      answerList(networkFailure());

      await renderWithProviders(<ChurnRiskScreen />);

      expect(await screen.findByText(OFFLINE_TEXT)).toBeOnTheScreen();
      expect(
        screen.getByRole("button", { name: "Tentar de novo" }),
      ).toBeOnTheScreen();
      expect(screen.queryByText("Construtora Exemplo Ltda")).toBeNull();
    });
  });

  describe("states", () => {
    it("shows that it is fetching from the portal server", async () => {
      answerList(pending());

      await renderWithProviders(<ChurnRiskScreen />);

      expect(
        await screen.findByLabelText("Buscando no servidor do portal…"),
      ).toBeOnTheScreen();
    });

    it("reports a server error and fetches again on retry", async () => {
      answerList(
        jsonResponse(null, { status: 500 }),
        jsonResponse(churnRiskResponse()),
      );
      await renderWithProviders(<ChurnRiskScreen />);

      expect(
        await screen.findByText(
          "Não foi possível carregar os clientes em risco.",
        ),
      ).toBeOnTheScreen();

      await userEvent.press(
        screen.getByRole("button", { name: "Tentar de novo" }),
      );

      expect(
        await screen.findByText("Construtora Exemplo Ltda"),
      ).toBeOnTheScreen();
    });

    it("denies access without showing any client", async () => {
      answerList(jsonResponse(null, { status: 403 }));

      await renderWithProviders(<ChurnRiskScreen />);

      expect(
        await screen.findByText("Acesso só para a gerência."),
      ).toBeOnTheScreen();
      await waitFor(() =>
        expect(screen.queryByText("Construtora Exemplo Ltda")).toBeNull(),
      );
      expect(
        screen.queryByRole("button", { name: "Tentar de novo" }),
      ).toBeNull();
    });
  });
});
