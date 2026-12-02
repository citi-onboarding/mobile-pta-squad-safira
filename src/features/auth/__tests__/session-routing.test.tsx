/**
 * The whole app, from startup: which screen the session opens, and how the
 * session ends. The real route files are mounted with expo-router's test
 * renderer; only `fetch` is faked.
 */
import {
  MANAGER,
  SALESPERSON,
  weeklySummaryResponse,
} from "@test/fixtures/weekly-summary";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import { callsTo, mockRoutes, networkFailure } from "@test/mocks/http-routes";
import { screen, userEvent, waitFor } from "@test/render";
import { renderRouter } from "expo-router/testing-library";

import AppLayout from "@/app/(app)/_layout";
import WeeklySummaryRoute from "@/app/(app)/index";
import SignInRoute from "@/app/(auth)/entrar";
import RootLayout from "@/app/_layout";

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

function startApp() {
  return renderRouter(
    {
      _layout: RootLayout,
      "(auth)/entrar": SignInRoute,
      "(app)/_layout": AppLayout,
      "(app)/index": WeeklySummaryRoute,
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
});
