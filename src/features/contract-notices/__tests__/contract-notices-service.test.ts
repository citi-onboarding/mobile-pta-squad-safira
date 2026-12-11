import {
  PAST_DEADLINE_ID,
  noticeConflict,
  noticesResponse,
} from "@test/fixtures/contract-notices";
import { jsonResponse, mockFetch } from "@test/mocks/http";

import { env } from "@/config/env";
import { HttpError } from "@/services/http";

import { contractNoticesService } from "../services/contract-notices-service";

const fetchMock = mockFetch();

describe("contractNoticesService", () => {
  it("asks the portal server for the notices", async () => {
    const notices = noticesResponse();
    fetchMock.mockResolvedValueOnce(jsonResponse(notices));

    await expect(contractNoticesService.getNotices()).resolves.toEqual(notices);
    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/avisos`,
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("marks a contract notice as handled with no body", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ id: PAST_DEADLINE_ID }));

    await contractNoticesService.markHandled(PAST_DEADLINE_ID);

    expect(fetchMock).toHaveBeenCalledWith(
      `${env.apiBaseUrl}/contratos/${PAST_DEADLINE_ID}/aviso-tratado`,
      expect.objectContaining({ method: "POST", body: undefined }),
    );
  });

  it("rejects a refusal with its status and body", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(noticeConflict("AVISO_JA_TRATADO"), { status: 409 }),
    );

    await expect(
      contractNoticesService.markHandled(PAST_DEADLINE_ID),
    ).rejects.toMatchObject({
      constructor: HttpError,
      status: 409,
      body: expect.objectContaining({ codigo: "AVISO_JA_TRATADO" }),
    });
  });
});
