import { gaugeReading } from "../utils/revenue-gauge";

describe("gaugeReading", () => {
  it("scales to 25% above the larger week, rounded up to R$ 100.000", () => {
    const reading = gaugeReading(41234500, 38000000);

    expect(reading.scaleCentavos).toBe(60000000);
    expect(reading.current).toBeCloseTo(0.6872, 4);
    expect(reading.previous).toBeCloseTo(0.6333, 4);
  });

  it("uses the previous week when it was the larger one", () => {
    const reading = gaugeReading(20000000, 50000000);

    expect(reading.scaleCentavos).toBe(70000000);
    expect(reading.previous).toBeCloseTo(0.7143, 4);
  });

  it("keeps a scale of R$ 100.000 when both weeks are small or empty", () => {
    expect(gaugeReading(0, 0)).toEqual({
      scaleCentavos: 10000000,
      current: 0,
      previous: 0,
    });
    expect(gaugeReading(112500, 100000).scaleCentavos).toBe(10000000);
  });
});
