import { jsonResponse, mockFetch } from "@test/mocks/http";
import { networkFailure } from "@test/mocks/http-routes";

import { env } from "@/config/env";
import { HttpError } from "@/services/http";

import { authService } from "../services/auth-service";

const fetchMock = mockFetch();

const MANAGER = {
  id: "7d3b2c1a-0000-4000-8000-000000000001",
  nome: "Fernanda Cavalcanti",
  papel: "GERENTE",
};

describe("authService", () => {
  describe("signIn", () => {
    it("sends the email and the password to the portal server", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(MANAGER));

      await authService.signIn({
        email: "fernanda@distrilux.test",
        senha: "segredo",
      });

      expect(fetchMock).toHaveBeenCalledWith(
        `${env.apiBaseUrl}/auth/login`,
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({
            email: "fernanda@distrilux.test",
            senha: "segredo",
          }),
        }),
      );
    });

    it("rejects with the status when the credentials are refused", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 401 }));

      const error = await authService
        .signIn({ email: "x@distrilux.test", senha: "errada" })
        .catch((e: unknown) => e);

      expect(error).toBeInstanceOf(HttpError);
      expect((error as HttpError).status).toBe(401);
    });
  });

  describe("getSession", () => {
    it("asks the portal server who is signed in", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(MANAGER));

      await expect(authService.getSession()).resolves.toEqual(MANAGER);
      expect(fetchMock).toHaveBeenCalledWith(
        `${env.apiBaseUrl}/auth/me`,
        expect.objectContaining({ method: "GET" }),
      );
    });

    it("answers null when there is no session", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 401 }));

      await expect(authService.getSession()).resolves.toBeNull();
    });

    it("rejects when the server cannot be reached", async () => {
      fetchMock.mockRejectedValueOnce(networkFailure());

      const error = (await authService
        .getSession()
        .catch((e: unknown) => e)) as HttpError;

      expect(error).toBeInstanceOf(HttpError);
      expect(error.isNetworkError).toBe(true);
    });
  });

  describe("signOut", () => {
    it("ends the session on the portal server", async () => {
      fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 204 }));

      await authService.signOut();

      expect(fetchMock).toHaveBeenCalledWith(
        `${env.apiBaseUrl}/auth/logout`,
        expect.objectContaining({ method: "POST" }),
      );
    });
  });
});
