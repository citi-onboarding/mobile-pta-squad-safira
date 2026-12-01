import {
  formatDateTime,
  formatDay,
  formatTime,
  formatWeekDay,
} from "../format-date-time";

describe("formatDateTime", () => {
  it("shows a moment as DD/MM/YYYY HH:mm in Recife time", () => {
    expect(formatDateTime(Date.parse("2026-12-01T13:05:00.000Z"))).toBe(
      "01/12/2026 10:05",
    );
  });

  it("keeps the Recife day when it is already the next day in UTC", () => {
    expect(formatDateTime(Date.parse("2026-12-02T01:30:00.000Z"))).toBe(
      "01/12/2026 22:30",
    );
  });
});

describe("formatDay", () => {
  it("shows the Recife day of a moment as DD/MM/YYYY", () => {
    expect(formatDay(Date.parse("2026-11-30T12:00:00.000Z"))).toBe(
      "30/11/2026",
    );
  });
});

describe("formatTime", () => {
  it("shows the Recife time of a moment as HH:mm", () => {
    expect(formatTime(Date.parse("2026-12-01T12:41:00.000Z"))).toBe("09:41");
  });
});

describe("formatWeekDay", () => {
  it("shows a calendar date from the API as DD/MM", () => {
    expect(formatWeekDay("2026-11-30")).toBe("30/11");
  });

  it("does not move the day with the time zone", () => {
    expect(formatWeekDay("2026-12-01")).toBe("01/12");
  });

  it("rejects a date that is not YYYY-MM-DD", () => {
    expect(() => formatWeekDay("01/12/2026")).toThrow(TypeError);
  });
});
