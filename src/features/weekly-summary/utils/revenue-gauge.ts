// R$ 100.000 in cents: the gauge's scale is a round multiple of it.
const SCALE_STEP_CENTAVOS = 10_000_000;

export type GaugeReading = {
  /** The amount at the end of the arc, in cents. */
  scaleCentavos: number;
  /** Where this week's revenue sits on the arc, from 0 to 1. */
  current: number;
  /** Where the previous week's revenue sits on the arc, from 0 to 1. */
  previous: number;
};

/**
 * The scale of the visual proposal shown to the client: 25% above the larger
 * week, rounded up to the next R$ 100.000, so both weeks fit with room to grow.
 */
export function gaugeReading(
  currentCentavos: number,
  previousCentavos: number,
): GaugeReading {
  const larger = Math.max(currentCentavos, previousCentavos);
  const scaleCentavos = Math.max(
    SCALE_STEP_CENTAVOS,
    Math.ceil((larger * 1.25) / SCALE_STEP_CENTAVOS) * SCALE_STEP_CENTAVOS,
  );
  const onArc = (value: number) =>
    Math.min(Math.max(value / scaleCentavos, 0), 1);

  return {
    scaleCentavos,
    current: onArc(currentCentavos),
    previous: onArc(previousCentavos),
  };
}
