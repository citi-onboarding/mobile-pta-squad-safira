import { churnRiskResponse } from "@test/fixtures/churn-risk";
import { jsonResponse, mockFetch } from "@test/mocks/http";

import { env } from "@/config/env";
import { HttpError } from "@/services/http";

import { churnRiskService } from "../services/churn-risk-service";

const fetchMock = mockFetch();

describe("churnRiskService", () => {
  it("asks the portal server for the clients at risk, with no filter", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(churnRiskResponse()));

    await churnRiskService.getList();

    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/clientes-em-risco`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("returns the list as the server sends it", async () => {
    const list = churnRiskResponse();
    fetchMock.mockResolvedValueOnce(jsonResponse(list));

    await expect(churnRiskService.getList()).resolves.toEqual(list);
  });

  it("rejects with the status when the server refuses", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 403 }));

    await expect(churnRiskService.getList()).rejects.toMatchObject({
      constructor: HttpError,
      status: 403,
    });
  });
});
