import { weeklySummaryResponse } from "@test/fixtures/weekly-summary";
import { jsonResponse, mockFetch } from "@test/mocks/http";

import { env } from "@/config/env";
import { HttpError } from "@/services/http";

import { weeklySummaryService } from "../services/weekly-summary-service";

const fetchMock = mockFetch();

describe("weeklySummaryService", () => {
  it("asks the portal server for the current week, with no date", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(weeklySummaryResponse()));

    await weeklySummaryService.getCurrentWeek();

    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/painel/semana`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("returns the summary as the server sends it", async () => {
    const week = weeklySummaryResponse();
    fetchMock.mockResolvedValueOnce(jsonResponse(week));

    await expect(weeklySummaryService.getCurrentWeek()).resolves.toEqual(week);
  });

  it("rejects with the status when the server refuses", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(null, { status: 403 }));

    const error = (await weeklySummaryService
      .getCurrentWeek()
      .catch((e: unknown) => e)) as HttpError;

    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(403);
  });
});
