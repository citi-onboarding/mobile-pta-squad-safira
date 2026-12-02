import {
  ADMINISTRATOR,
  FINANCE,
  MANAGER,
  SALESPERSON,
} from "@test/fixtures/weekly-summary";
import { jsonResponse, mockFetch } from "@test/mocks/http";
import {
  callsTo,
  mockRoutes,
  networkFailure,
  pending,
} from "@test/mocks/http-routes";
import { renderWithProviders, screen, userEvent, waitFor } from "@test/render";

import { SignInScreen } from "../components/sign-in-screen";

const fetchMock = mockFetch();

async function signIn(email = "fernanda@distrilux.test", senha = "segredo") {
  const user = userEvent.setup();
  if (email) await user.type(screen.getByLabelText("E-mail"), email);
  if (senha) await user.type(screen.getByLabelText("Senha"), senha);
  await user.press(screen.getByRole("button", { name: "Entrar" }));
}

describe("SignInScreen", () => {
  it("presents the manager app sign-in", async () => {
    await renderWithProviders(<SignInScreen />);

    expect(screen.getByLabelText("DistriLux")).toBeOnTheScreen();
    expect(screen.getByText("Comercial")).toBeOnTheScreen();
    expect(
      screen.getByText("Entre com o mesmo e-mail e senha do portal."),
    ).toBeOnTheScreen();
  });

  it("labels the fields and the button for screen readers", async () => {
    await renderWithProviders(<SignInScreen />);

    expect(screen.getByLabelText("E-mail")).toBeOnTheScreen();
    expect(screen.getByLabelText("Senha")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeOnTheScreen();
  });

  it("signs in on the portal server and then asks who is signed in", async () => {
    mockRoutes(fetchMock, {
      "POST /auth/login": [jsonResponse(MANAGER)],
      "GET /auth/me": [jsonResponse(MANAGER)],
    });
    await renderWithProviders(<SignInScreen />);

    await signIn();

    await waitFor(() =>
      expect(callsTo(fetchMock, "GET /auth/me")).toHaveLength(1),
    );
    const [, login] = callsTo(fetchMock, "POST /auth/login")[0];
    expect(login.body).toBe(
      JSON.stringify({ email: "fernanda@distrilux.test", senha: "segredo" }),
    );
    expect(callsTo(fetchMock, "POST /auth/logout")).toHaveLength(0);
    expect(screen.queryByText("Acesso só para a gerência.")).toBeNull();
  });

  it("shows that the sign-in is in progress and blocks a second one", async () => {
    mockRoutes(fetchMock, { "POST /auth/login": [pending()] });
    await renderWithProviders(<SignInScreen />);

    await signIn();

    const button = await screen.findByRole("button", { name: "Entrando…" });
    expect(button).toBeDisabled();
  });

  it("asks for both empty fields without calling the server", async () => {
    await renderWithProviders(<SignInScreen />);

    await signIn("", "");

    expect(await screen.findByText("Preencha o e-mail.")).toBeOnTheScreen();
    expect(screen.getByText("Preencha a senha.")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("asks for the email without calling the server", async () => {
    await renderWithProviders(<SignInScreen />);

    await signIn("", "segredo");

    expect(await screen.findByText("Preencha o e-mail.")).toBeOnTheScreen();
    expect(screen.queryByText("Preencha a senha.")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("outlines the field in error in Pitanga and the other in the outline color", async () => {
    await renderWithProviders(<SignInScreen />);

    await signIn("", "segredo");

    await screen.findByText("Preencha o e-mail.");
    expect(screen.getByLabelText("E-mail").props.className).toContain(
      "border-danger",
    );
    expect(screen.getByLabelText("Senha").props.className).toContain(
      "border-input",
    );
  });

  it("asks for the password without calling the server", async () => {
    await renderWithProviders(<SignInScreen />);

    await signIn("fernanda@distrilux.test", "");

    expect(await screen.findByText("Preencha a senha.")).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses an email without a valid shape without calling the server", async () => {
    await renderWithProviders(<SignInScreen />);

    await signIn("fernanda@distrilux", "segredo");

    expect(
      await screen.findByText(
        "Digite um e-mail válido, como nome@distrilux.com.br.",
      ),
    ).toBeOnTheScreen();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("refuses wrong credentials without saying which one, keeping the email", async () => {
    mockRoutes(fetchMock, {
      "POST /auth/login": [jsonResponse(null, { status: 401 })],
    });
    await renderWithProviders(<SignInScreen />);

    await signIn("fernanda@distrilux.test", "errada");

    expect(
      await screen.findByText("E-mail ou senha incorretos."),
    ).toBeOnTheScreen();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "E-mail ou senha incorretos.",
    );
    expect(
      screen.getByDisplayValue("fernanda@distrilux.test"),
    ).toBeOnTheScreen();
  });

  it("asks to wait after too many attempts", async () => {
    mockRoutes(fetchMock, {
      "POST /auth/login": [jsonResponse(null, { status: 429 })],
    });
    await renderWithProviders(<SignInScreen />);

    await signIn();

    expect(
      await screen.findByText(
        "Muitas tentativas. Aguarde um minuto e tente novamente.",
      ),
    ).toBeOnTheScreen();
  });

  it("reports a server error", async () => {
    mockRoutes(fetchMock, {
      "POST /auth/login": [jsonResponse(null, { status: 500 })],
    });
    await renderWithProviders(<SignInScreen />);

    await signIn();

    expect(
      await screen.findByText("Não foi possível entrar. Tente novamente."),
    ).toBeOnTheScreen();
  });

  it("reports a sign-in that never reached the server", async () => {
    mockRoutes(fetchMock, { "POST /auth/login": [networkFailure()] });
    await renderWithProviders(<SignInScreen />);

    await signIn();

    expect(
      await screen.findByText("Não foi possível entrar. Tente novamente."),
    ).toBeOnTheScreen();
  });

  it("reports a sign-in whose session the server does not find", async () => {
    mockRoutes(fetchMock, {
      "POST /auth/login": [jsonResponse(MANAGER)],
      "GET /auth/me": [jsonResponse(null, { status: 401 })],
    });
    await renderWithProviders(<SignInScreen />);

    await signIn();

    expect(
      await screen.findByText("Não foi possível entrar. Tente novamente."),
    ).toBeOnTheScreen();
  });

  it.each([
    ["a salesperson", SALESPERSON],
    ["the finance role", FINANCE],
    ["an administrator", ADMINISTRATOR],
  ])("signs %s out on the server and keeps them out", async (_, person) => {
    mockRoutes(fetchMock, {
      "POST /auth/login": [jsonResponse(person)],
      "GET /auth/me": [jsonResponse(person)],
      "POST /auth/logout": [jsonResponse(null, { status: 204 })],
    });
    await renderWithProviders(<SignInScreen />);

    await signIn("pessoa@distrilux.test", "segredo");

    expect(
      await screen.findByText("Acesso só para a gerência."),
    ).toBeOnTheScreen();
    expect(callsTo(fetchMock, "POST /auth/logout")).toHaveLength(1);
  });
  it("clears the refusal when the person tries again", async () => {
    mockRoutes(fetchMock, {
      "POST /auth/login": [jsonResponse(SALESPERSON)],
      "GET /auth/me": [jsonResponse(SALESPERSON)],
      "POST /auth/logout": [jsonResponse(null, { status: 204 })],
    });
    await renderWithProviders(<SignInScreen />);
    await signIn("patricia@distrilux.test", "segredo");
    await screen.findByText("Acesso só para a gerência.");

    await userEvent.clear(screen.getByLabelText("E-mail"));
    await userEvent.clear(screen.getByLabelText("Senha"));
    await userEvent.press(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Preencha o e-mail.")).toBeOnTheScreen();
    expect(screen.queryByText("Acesso só para a gerência.")).toBeNull();
  });
});
