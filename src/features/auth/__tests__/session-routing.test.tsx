/**
 * The whole app, from startup: which screen the session opens, and how the
 * session ends. The real route files are mounted with expo-router's test
 * renderer; only `fetch` is faked.
 */
import AsyncStorage from "@react-native-async-storage/async-storage";
import { churnRiskResponse } from "@test/fixtures/churn-risk";
import { keepOnPhone } from "@test/fixtures/kept-numbers";
import {
  MANAGER,
  SALESPERSON,
  weeklySummaryResponse,
} from "@test/fixtures/weekly-summary";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  callsTo,
  mockRoutes,
  networkFailure,
  pending,
} from "@test/mocks/http-routes";
import { act, screen, userEvent, waitFor } from "@test/render";
import { renderRouter } from "expo-router/testing-library";

import AppLayout from "@/app/(app)/_layout";
import WeeklySummaryRoute from "@/app/(app)/index";
import RiskRoute from "@/app/(app)/risco";
import SignInRoute from "@/app/(auth)/entrar";
import RootLayout from "@/app/_layout";
import { KEPT_NUMBERS_STORAGE_KEY } from "@/shared/storage";

// NativeWind's stylesheet is consumed by Metro, not by Jest.
jest.mock("@/styles/global.css", () => ({}));

// Without real screen metrics the safe-area provider renders nothing.
jest.mock(
  "react-native-safe-area-context",
  () => jest.requireActual("react-native-safe-area-context/jest/mock").default,
);

const fetchMock = mockFetch();

const SIGN_IN_TEXT = "Entre com o mesmo e-mail e senha do portal.";
const OFFLINE_TEXT = "Erro ao conectar. Confira a conexão e tente novamente.";
const SALES = /R\$\s1\.125,00/;

const OTHER_MANAGER = {
  id: "7d3b2c1a-0000-4000-8000-000000000009",
  nome: "Marina Souza",
  papel: "GERENTE",
} as const;

function keptNumbers() {
  return AsyncStorage.getItem(KEPT_NUMBERS_STORAGE_KEY);
}

// The persister writes at most once a second, and expo-router's test renderer
// runs on fake timers.
async function waitUntilKept() {
  await screen.findByText(SALES);
  await act(() => jest.advanceTimersByTimeAsync(1500));
  await expect(keptNumbers()).resolves.toContain("112500");
}

function startApp() {
  return renderRouter(
    {
      _layout: RootLayout,
      "(auth)/entrar": SignInRoute,
      "(app)/_layout": AppLayout,
      "(app)/index": WeeklySummaryRoute,
      "(app)/risco": RiskRoute,
    },
    { initialUrl: "/" },
  );
}

describe("session routing", () => {
  it("opens the weekly summary when a sales manager session exists", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [jsonResponse(MANAGER)],
      "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
    });

    await startApp();

    expect(await screen.findByText("Olá, Fernanda")).toBeOnTheScreen();
    expect(screen.getByText("Esta semana")).toBeOnTheScreen();
    expect(screen.queryByText(SIGN_IN_TEXT)).toBeNull();
  });

  it("opens the sign-in when there is no session", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [jsonResponse(null, { status: 401 })],
    });

    await startApp();

    expect(await screen.findByText(SIGN_IN_TEXT)).toBeOnTheScreen();
    expect(callsTo(fetchMock, "GET /painel/semana")).toHaveLength(0);
  });

  it("signs out a session of another role and explains why", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [jsonResponse(SALESPERSON)],
      "POST /auth/logout": [jsonResponse(null, { status: 204 })],
    });

    await startApp();

    expect(
      await screen.findByText("Acesso só para a gerência."),
    ).toBeOnTheScreen();
    expect(screen.getByText(SIGN_IN_TEXT)).toBeOnTheScreen();
    expect(callsTo(fetchMock, "POST /auth/logout")).toHaveLength(1);
    expect(callsTo(fetchMock, "GET /painel/semana")).toHaveLength(0);
  });

  it("offers a retry when the server cannot be reached on startup", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [networkFailure(), jsonResponse(MANAGER)],
      "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
    });

    await startApp();

    expect(await screen.findByText(OFFLINE_TEXT)).toBeOnTheScreen();

    await userEvent.press(
      screen.getByRole("button", { name: "Tentar de novo" }),
    );

    expect(await screen.findByText("Olá, Fernanda")).toBeOnTheScreen();
  });

  it("takes a sales manager from the sign-in to the weekly summary", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [
        jsonResponse(null, { status: 401 }),
        jsonResponse(MANAGER),
      ],
      "POST /auth/login": [jsonResponse(MANAGER)],
      "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
    });
    await startApp();
    await screen.findByText(SIGN_IN_TEXT);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText("E-mail"), "fernanda@distrilux.test");
    await user.type(screen.getByLabelText("Senha"), "segredo");
    await user.press(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Olá, Fernanda")).toBeOnTheScreen();
    expect(screen.getByText("Esta semana")).toBeOnTheScreen();
  });

  it("returns to the sign-in when the session expires", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [jsonResponse(MANAGER)],
      "GET /painel/semana": [jsonResponse(null, { status: 401 })],
    });

    await startApp();

    expect(await screen.findByText(SIGN_IN_TEXT)).toBeOnTheScreen();
  });

  it("signs out on the server and returns to the sign-in", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [jsonResponse(MANAGER)],
      "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
      "POST /auth/logout": [jsonResponse(null, { status: 204 })],
    });
    await startApp();

    await userEvent.press(await screen.findByRole("button", { name: "Sair" }));

    expect(await screen.findByText(SIGN_IN_TEXT)).toBeOnTheScreen();
    expect(callsTo(fetchMock, "POST /auth/logout")).toHaveLength(1);
  });

  it("returns to the sign-in even when the sign-out cannot reach the server", async () => {
    mockRoutes(fetchMock, {
      "GET /auth/me": [jsonResponse(MANAGER)],
      "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
      "POST /auth/logout": [networkFailure()],
    });
    await startApp();

    await userEvent.press(await screen.findByRole("button", { name: "Sair" }));

    await waitFor(() =>
      expect(screen.getByText(SIGN_IN_TEXT)).toBeOnTheScreen(),
    );
  });

  describe("tabs", () => {
    it("shows the tabs Início and Risco and opens the clients at risk", async () => {
      mockRoutes(fetchMock, {
        "GET /auth/me": [jsonResponse(MANAGER)],
        "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
        "GET /clientes-em-risco": [jsonResponse(churnRiskResponse())],
      });
      await startApp();
      await screen.findByText("Esta semana");

      expect(screen.getByText("Início")).toBeOnTheScreen();
      await userEvent.press(screen.getByText("Risco"));

      expect(
        await screen.findByText("Construtora Exemplo Ltda"),
      ).toBeOnTheScreen();
      expect(callsTo(fetchMock, "GET /clientes-em-risco")).toHaveLength(1);
    });

    it("opens the risk tab from the clients at risk of the week", async () => {
      mockRoutes(fetchMock, {
        "GET /auth/me": [jsonResponse(MANAGER)],
        "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
        "GET /clientes-em-risco": [jsonResponse(churnRiskResponse())],
      });
      await startApp();

      await userEvent.press(
        await screen.findByRole("button", { name: /^Clientes em risco/ }),
      );

      expect(
        await screen.findByText("Construtora Exemplo Ltda"),
      ).toBeOnTheScreen();
    });
  });

  describe("numbers kept on the phone", () => {
    it("erases the kept numbers when the sales manager signs out", async () => {
      mockRoutes(fetchMock, {
        "GET /auth/me": [jsonResponse(MANAGER)],
        "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
        "POST /auth/logout": [jsonResponse(null, { status: 204 })],
      });
      await startApp();
      await waitUntilKept();

      await userEvent.press(screen.getByRole("button", { name: "Sair" }));

      expect(await screen.findByText(SIGN_IN_TEXT)).toBeOnTheScreen();
      expect((await keptNumbers()) ?? "").not.toContain("112500");
      // A write still waiting for the persister's throttle must not bring the
      // numbers back.
      await act(() => jest.advanceTimersByTimeAsync(1500));
      expect((await keptNumbers()) ?? "").not.toContain("112500");
    });

    it("erases the kept numbers when the session expires", async () => {
      mockRoutes(fetchMock, {
        "GET /auth/me": [jsonResponse(MANAGER)],
        "GET /painel/semana": [jsonResponse(weeklySummaryResponse())],
        "GET /clientes-em-risco": [jsonResponse(null, { status: 401 })],
      });
      await startApp();
      await waitUntilKept();

      await userEvent.press(screen.getByText("Risco"));

      expect(await screen.findByText(SIGN_IN_TEXT)).toBeOnTheScreen();
      await waitFor(() => expect(keptNumbers()).resolves.toBeNull());
    });

    it("shows another account none of the previous numbers", async () => {
      mockRoutes(fetchMock, {
        "GET /auth/me": [jsonResponse(MANAGER), jsonResponse(OTHER_MANAGER)],
        "GET /painel/semana": [
          jsonResponse(weeklySummaryResponse()),
          pending(),
        ],
        "POST /auth/logout": [jsonResponse(null, { status: 204 })],
        "POST /auth/login": [jsonResponse(OTHER_MANAGER)],
      });
      await startApp();
      await waitUntilKept();
      await userEvent.press(screen.getByRole("button", { name: "Sair" }));
      await screen.findByText(SIGN_IN_TEXT);

      const user = userEvent.setup();
      await user.type(screen.getByLabelText("E-mail"), "marina@distrilux.test");
      await user.type(screen.getByLabelText("Senha"), "segredo");
      await user.press(screen.getByRole("button", { name: "Entrar" }));

      expect(await screen.findByText("Olá, Marina")).toBeOnTheScreen();
      expect(
        screen.getByLabelText("Buscando no servidor do portal…"),
      ).toBeOnTheScreen();
      expect(screen.queryByText(SALES)).toBeNull();
      expect((await keptNumbers()) ?? "").not.toContain("112500");
    });

    describe("started again", () => {
      const FETCHED_AT = Date.parse("2026-12-08T12:30:00.000Z");
      const OFFLINE_BANNER =
        "Sem conexão. Mostrando os números de 08/12/2026 09:30.";

      beforeEach(async () => {
        await keepOnPhone(
          [[["weekly-summary"], weeklySummaryResponse()]],
          FETCHED_AT,
        );
      });

      it("opens the kept numbers without connection, with no greeting", async () => {
        mockRoutes(fetchMock, {
          "GET /auth/me": [networkFailure()],
          "GET /painel/semana": [networkFailure()],
        });

        await startApp();

        expect(await screen.findByText(OFFLINE_BANNER)).toBeOnTheScreen();
        expect(screen.getByText(SALES)).toBeOnTheScreen();
        expect(screen.queryByText(/^Olá/)).toBeNull();
        expect(screen.queryByText(OFFLINE_TEXT)).toBeNull();
        expect(
          screen.queryByText("Não foi possível atualizar os números."),
        ).toBeNull();
      });

      it("greets the sales manager once a request reaches the server again", async () => {
        mockRoutes(fetchMock, {
          "GET /auth/me": [networkFailure(), jsonResponse(MANAGER)],
          "GET /painel/semana": [
            networkFailure(),
            jsonResponse(weeklySummaryResponse()),
          ],
        });
        await startApp();
        await screen.findByText(OFFLINE_BANNER);

        const { refreshControl } = screen.getByTestId(
          "weekly-summary-scroll",
        ).props;
        await act(async () => {
          refreshControl.props.onRefresh();
        });

        expect(await screen.findByText("Olá, Fernanda")).toBeOnTheScreen();
        expect(screen.queryByText(OFFLINE_BANNER)).toBeNull();
      });

      it.each([503, 429])(
        "keeps the kept numbers when the session check answers %i after an offline start",
        async (status) => {
          mockRoutes(fetchMock, {
            "GET /auth/me": [networkFailure(), jsonResponse(null, { status })],
            "GET /painel/semana": [
              networkFailure(),
              jsonResponse(weeklySummaryResponse()),
            ],
          });
          await startApp();
          await screen.findByText(OFFLINE_BANNER);

          const { refreshControl } = screen.getByTestId(
            "weekly-summary-scroll",
          ).props;
          await act(async () => {
            refreshControl.props.onRefresh();
          });
          await waitFor(() =>
            expect(callsTo(fetchMock, "GET /auth/me")).toHaveLength(2),
          );
          await act(() => jest.advanceTimersByTimeAsync(100));

          expect(screen.getByText(SALES)).toBeOnTheScreen();
          expect(screen.queryByText(OFFLINE_TEXT)).toBeNull();
        },
      );

      it("erases the kept numbers when the session checked again belongs to another role", async () => {
        mockRoutes(fetchMock, {
          "GET /auth/me": [networkFailure(), jsonResponse(SALESPERSON)],
          // Once that person is signed out, the server refuses the numbers.
          "GET /painel/semana": [
            networkFailure(),
            jsonResponse(weeklySummaryResponse()),
            jsonResponse(null, { status: 401 }),
          ],
          "POST /auth/logout": [jsonResponse(null, { status: 204 })],
        });
        await startApp();
        await screen.findByText(OFFLINE_BANNER);

        const { refreshControl } = screen.getByTestId(
          "weekly-summary-scroll",
        ).props;
        await act(async () => {
          refreshControl.props.onRefresh();
        });

        expect(await screen.findByText(SIGN_IN_TEXT)).toBeOnTheScreen();
        await act(() => jest.advanceTimersByTimeAsync(1500));
        expect((await keptNumbers()) ?? "").not.toContain("112500");
      });

      it("erases the kept numbers when the server finds no session", async () => {
        mockRoutes(fetchMock, {
          "GET /auth/me": [jsonResponse(null, { status: 401 })],
        });

        await startApp();

        expect(await screen.findByText(SIGN_IN_TEXT)).toBeOnTheScreen();
        await waitFor(async () =>
          expect((await keptNumbers()) ?? "").not.toContain("112500"),
        );
      });

      it("erases the kept numbers when the session belongs to another role", async () => {
        mockRoutes(fetchMock, {
          "GET /auth/me": [jsonResponse(SALESPERSON)],
          "POST /auth/logout": [jsonResponse(null, { status: 204 })],
        });

        await startApp();

        expect(
          await screen.findByText("Acesso só para a gerência."),
        ).toBeOnTheScreen();
        await waitFor(async () =>
          expect((await keptNumbers()) ?? "").not.toContain("112500"),
        );
      });
    });
  });
});
