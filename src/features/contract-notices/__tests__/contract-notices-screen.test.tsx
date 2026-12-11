import {
  PAST_DEADLINE_ID,
  noticeConflict,
  noticesResponse,
  pastDeadlineContract,
  toWarnContract,
  waitingOrder,
} from "@test/fixtures/contract-notices";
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

import { ContractNoticesScreen } from "../components/contract-notices-screen";

const fetchMock = mockFetch();

const OFFLINE_TEXT = "Erro ao conectar. Confira a conexão e tente novamente.";
const MARK_ROUTE = `POST /contratos/${PAST_DEADLINE_ID}/aviso-tratado`;
const PAST_LINE = "Contrato CT-SEED-03 · Prazo de aviso vencido em 05/12/2026";
const WARN_LINE = "Contrato CT-SEED-02 · Avisar até 20/12/2026";

function answer(notices: RouteAnswer[], mark: RouteAnswer[] = []) {
  mockRoutes(fetchMock, {
    "GET /avisos": notices,
    ...(mark.length > 0 ? { [MARK_ROUTE]: mark } : {}),
  });
}

async function showNotices(notices: RouteAnswer[], mark: RouteAnswer[] = []) {
  answer(notices, mark);
  await renderWithProviders(<ContractNoticesScreen />);
  await screen.findByText("Construtora Escarpa S.A.");
}

async function pullToRefresh() {
  const { refreshControl } = screen.getByTestId(
    "contract-notices-scroll",
  ).props;
  await act(async () => {
    refreshControl.props.onRefresh();
  });
}

async function askToMark() {
  await userEvent.press(
    screen.getByRole("button", {
      name: "Marcar como tratado o aviso do contrato CT-SEED-03",
    }),
  );
}

function setNow(iso: string) {
  return jest.spyOn(Date, "now").mockReturnValue(Date.parse(iso));
}

describe("ContractNoticesScreen", () => {
  beforeEach(() => {
    setNow("2026-12-10T12:00:00.000Z");
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // The first render of the file loads React Native and takes about 5 s on a
  // slow machine, the default limit (churn-risk's first test takes as long).
  const COLD_RENDER_TIMEOUT_MS = 15_000;

  describe("notices", () => {
    it(
      "shows the contracts, then the orders, as the server sends them",
      async () => {
        await showNotices([jsonResponse(noticesResponse())]);

        expect(screen.getByText("Avisos")).toBeOnTheScreen();
        expect(screen.getByText(PAST_LINE)).toBeOnTheScreen();
        expect(screen.getByText("Comercial Exemplo Ltda")).toBeOnTheScreen();
        expect(screen.getByText(WARN_LINE)).toBeOnTheScreen();
        expect(
          screen.getAllByText("Ao vencer, o cliente fica bloqueado no ERP."),
        ).toHaveLength(2);
        expect(
          screen.getAllByRole("button", { name: /^Marcar como tratado/ }),
        ).toHaveLength(2);
        expect(screen.getByText("Há mais de 1 dia útil")).toBeOnTheScreen();
        expect(screen.getByText("Delta Construções Ltda")).toBeOnTheScreen();
        expect(screen.getByText("Vendedor: Patrícia Lins")).toBeOnTheScreen();
        expect(screen.getByText(/R\$\s1\.234,56/)).toBeOnTheScreen();

        const order = screen
          .getAllByTestId(/^notice-/)
          .map((entry) => entry.props.testID as string);
        expect(order).toEqual([
          `notice-contract-${PAST_DEADLINE_ID}`,
          `notice-contract-${toWarnContract().id}`,
          `notice-order-${waitingOrder().id}`,
        ]);
        expect(callsTo(fetchMock, "GET /avisos")).toHaveLength(1);
      },
      COLD_RENDER_TIMEOUT_MS,
    );

    it("says there is no pending notice", async () => {
      answer([jsonResponse(noticesResponse([], []))]);
      await renderWithProviders(<ContractNoticesScreen />);

      expect(
        await screen.findByText("Nenhum aviso pendente."),
      ).toBeOnTheScreen();
    });

    it("reads each notice as one sentence to a screen reader", async () => {
      await showNotices([jsonResponse(noticesResponse())]);

      expect(
        screen.getByLabelText(
          `Construtora Escarpa S.A. ${PAST_LINE}. Ao vencer, o cliente fica bloqueado no ERP.`,
        ),
      ).toBeOnTheScreen();
      expect(
        screen.getByLabelText(
          /^Há mais de 1 dia útil\. Delta Construções Ltda\. Vendedor: Patrícia Lins\. R\$\s1\.234,56\.$/,
        ),
      ).toBeOnTheScreen();
    });
  });

  describe("marking a notice as handled", () => {
    it("asks first, then marks the notice and reads the notices again", async () => {
      await showNotices(
        [
          jsonResponse(noticesResponse()),
          jsonResponse(noticesResponse([toWarnContract()], [])),
        ],
        [jsonResponse({ id: PAST_DEADLINE_ID })],
      );

      await askToMark();
      expect(
        screen.getByText("Marcar o aviso do contrato CT-SEED-03 como tratado?"),
      ).toBeOnTheScreen();
      expect(callsTo(fetchMock, MARK_ROUTE)).toHaveLength(0);
      await userEvent.press(screen.getByRole("button", { name: "Confirmar" }));

      await waitFor(() =>
        expect(screen.queryByText("Construtora Escarpa S.A.")).toBeNull(),
      );
      expect(callsTo(fetchMock, MARK_ROUTE)).toHaveLength(1);
      expect(screen.getByText(WARN_LINE)).toBeOnTheScreen();
    });

    it("shows that the mark is in progress", async () => {
      await showNotices([jsonResponse(noticesResponse())], [pending()]);

      await askToMark();
      await userEvent.press(screen.getByRole("button", { name: "Confirmar" }));

      expect(screen.getByRole("button", { name: "Confirmar" })).toBeBusy();
    });

    it("keeps the message when the last notice was already handled", async () => {
      await showNotices(
        [
          jsonResponse(noticesResponse([pastDeadlineContract()], [])),
          jsonResponse(noticesResponse([], [])),
        ],
        [jsonResponse(noticeConflict("AVISO_JA_TRATADO"), { status: 409 })],
      );

      await askToMark();
      await userEvent.press(screen.getByRole("button", { name: "Confirmar" }));

      expect(
        await screen.findByText("Nenhum aviso pendente."),
      ).toBeOnTheScreen();
      expect(screen.getByText("Este aviso já foi tratado.")).toBeOnTheScreen();
    });

    it("keeps the other contracts from being marked while one is in progress", async () => {
      await showNotices([jsonResponse(noticesResponse())], [pending()]);

      await askToMark();
      await userEvent.press(screen.getByRole("button", { name: "Confirmar" }));

      expect(
        screen.getByRole("button", {
          name: "Marcar como tratado o aviso do contrato CT-SEED-02",
        }),
      ).toBeDisabled();
    });

    it("closes the question on Cancelar and sends nothing", async () => {
      await showNotices([jsonResponse(noticesResponse())]);

      await askToMark();
      await userEvent.press(screen.getByRole("button", { name: "Cancelar" }));

      expect(screen.queryByText(/como tratado\?$/)).toBeNull();
      expect(screen.getByText(PAST_LINE)).toBeOnTheScreen();
      expect(callsTo(fetchMock, MARK_ROUTE)).toHaveLength(0);
    });

    it.each([
      ["AVISO_JA_TRATADO", "Este aviso já foi tratado."],
      ["CONTRATO_SEM_AVISO", "Este contrato não tem mais aviso para tratar."],
    ])(
      "answers %s with its message and reads the notices again",
      async (codigo, message) => {
        await showNotices(
          [jsonResponse(noticesResponse())],
          [jsonResponse(noticeConflict(codigo), { status: 409 })],
        );

        await askToMark();
        await userEvent.press(
          screen.getByRole("button", { name: "Confirmar" }),
        );

        expect(await screen.findByText(message)).toBeOnTheScreen();
        await waitFor(() =>
          expect(callsTo(fetchMock, "GET /avisos")).toHaveLength(2),
        );
      },
    );

    it.each([
      ["a server error", jsonResponse(null, { status: 500 })],
      ["no connection", networkFailure()],
    ])("keeps the contract and asks to try again on %s", async (_, failure) => {
      await showNotices([jsonResponse(noticesResponse())], [failure]);

      await askToMark();
      await userEvent.press(screen.getByRole("button", { name: "Confirmar" }));

      expect(
        await screen.findByText(
          "Não foi possível marcar o aviso como tratado. Tente de novo.",
        ),
      ).toBeOnTheScreen();
      expect(screen.getByText(PAST_LINE)).toBeOnTheScreen();
    });
  });

  describe("pull to refresh", () => {
    it("fetches the notices again and shows the new order", async () => {
      const second = {
        ...waitingOrder(),
        id: "019a0000-0000-7000-8000-000000000302",
        numero: 1043,
        cliente: { ...waitingOrder().cliente, razaoSocial: "Eco Obras Ltda" },
      };
      await showNotices([
        jsonResponse(noticesResponse()),
        jsonResponse(noticesResponse(undefined, [waitingOrder(), second])),
      ]);

      await pullToRefresh();

      expect(await screen.findByText("Eco Obras Ltda")).toBeOnTheScreen();
      expect(callsTo(fetchMock, "GET /avisos")).toHaveLength(2);
    });

    it("keeps the notices and says the refresh failed", async () => {
      await showNotices([
        jsonResponse(noticesResponse()),
        jsonResponse(null, { status: 500 }),
      ]);

      await pullToRefresh();

      expect(
        await screen.findByText("Não foi possível atualizar os números."),
      ).toBeOnTheScreen();
      expect(screen.getByText(PAST_LINE)).toBeOnTheScreen();
    });
  });

  describe("without connection", () => {
    it("keeps the notices and says when they were fetched", async () => {
      const now = setNow("2026-12-10T12:30:00.000Z");
      await showNotices([jsonResponse(noticesResponse()), networkFailure()]);

      now.mockReturnValue(Date.parse("2026-12-10T13:00:00.000Z"));
      await pullToRefresh();

      expect(
        await screen.findByText(
          "Sem conexão. Mostrando os números de 10/12/2026 09:30.",
        ),
      ).toBeOnTheScreen();
      expect(screen.getByText(PAST_LINE)).toBeOnTheScreen();
    });

    it("shows only the connection message when nothing is kept", async () => {
      answer([networkFailure()]);
      await renderWithProviders(<ContractNoticesScreen />);

      expect(await screen.findByText(OFFLINE_TEXT)).toBeOnTheScreen();
      expect(
        screen.getByRole("button", { name: "Tentar de novo" }),
      ).toBeOnTheScreen();
      expect(screen.queryByText("Construtora Escarpa S.A.")).toBeNull();
    });
  });

  describe("states", () => {
    it("shows that it is fetching from the portal server", async () => {
      answer([pending()]);
      await renderWithProviders(<ContractNoticesScreen />);

      expect(
        screen.getByText("Buscando no servidor do portal…"),
      ).toBeOnTheScreen();
    });

    it("reports a server error and fetches again on retry", async () => {
      answer([
        jsonResponse(null, { status: 500 }),
        jsonResponse(noticesResponse([pastDeadlineContract()], [])),
      ]);
      await renderWithProviders(<ContractNoticesScreen />);

      expect(
        await screen.findByText("Não foi possível carregar os avisos."),
      ).toBeOnTheScreen();
      await userEvent.press(
        screen.getByRole("button", { name: "Tentar de novo" }),
      );

      expect(
        await screen.findByText("Construtora Escarpa S.A."),
      ).toBeOnTheScreen();
    });

    it("denies access without showing any notice", async () => {
      answer([jsonResponse(null, { status: 403 })]);
      await renderWithProviders(<ContractNoticesScreen />);

      expect(
        await screen.findByText("Acesso só para a gerência."),
      ).toBeOnTheScreen();
      expect(screen.queryByText("Construtora Escarpa S.A.")).toBeNull();
    });
  });
});
