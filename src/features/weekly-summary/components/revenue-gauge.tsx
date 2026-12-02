import { View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";

import { colors } from "@/styles/tokens";

import { gaugeReading } from "../utils/revenue-gauge";

// Geometry of the visual proposal: a half circle of radius 100 centred at
// (130, 126), drawn in a 276 × 148 box.
const CX = 130;
const CY = 126;
const R = 100;
const TICKS = 21;

/** A point on the half circle, `fraction` 0 at the left end and 1 at the right. */
function pointAt(radius: number, fraction: number): [number, number] {
  const angle = Math.PI - fraction * Math.PI;
  return [CX + radius * Math.cos(angle), CY - radius * Math.sin(angle)];
}

function arc(from: number, to: number): string {
  const [x1, y1] = pointAt(R, from);
  const [x2, y2] = pointAt(R, to);
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${R} ${R} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/**
 * The semicircular gauge of the visual proposal shown to the client: this
 * week's revenue as the needle and the filled arc, the previous week as a mark.
 * The numbers are written beside it, so it never carries information alone.
 */
export function RevenueGauge({
  currentCentavos,
  previousCentavos,
}: {
  currentCentavos: number;
  previousCentavos: number;
}) {
  const reading = gaugeReading(currentCentavos, previousCentavos);
  const [markOuterX, markOuterY] = pointAt(R + 12, reading.previous);
  const [markInnerX, markInnerY] = pointAt(R - 12, reading.previous);
  const [needleX, needleY] = pointAt(R - 28, reading.current);

  return (
    // The accessibility props sit on a View: react-native-svg forwards them to
    // the web <svg> as unknown attributes.
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Faturamento da semana comparado à semana anterior"
    >
      <Svg width="100%" height={148} viewBox="-8 -8 276 148">
        <Path
          d={arc(0, 1)}
          fill="none"
          stroke={colors.brand.light}
          strokeWidth={14}
        />
        {reading.current > 0 ? (
          <Path
            d={arc(0, reading.current)}
            fill="none"
            stroke={colors.brand.DEFAULT}
            strokeWidth={14}
          />
        ) : null}
        {Array.from({ length: TICKS }, (_, index) => {
          const fraction = index / (TICKS - 1);
          const [x1, y1] = pointAt(R - 12, fraction);
          const [x2, y2] = pointAt(R - (index % 5 ? 17 : 22), fraction);
          return (
            <Line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={colors.ink.muted}
              strokeWidth={1.25}
              strokeLinecap="round"
            />
          );
        })}
        <Line
          x1={markOuterX}
          y1={markOuterY}
          x2={markInnerX}
          y2={markInnerY}
          stroke={colors.ink.DEFAULT}
          strokeWidth={2.5}
          strokeLinecap="round"
        />
        <Line
          x1={CX}
          y1={CY}
          x2={needleX}
          y2={needleY}
          stroke={colors.ink.DEFAULT}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <Circle cx={CX} cy={CY} r={7} fill={colors.ink.DEFAULT} />
        <Circle cx={CX} cy={CY} r={2.5} fill={colors.surface} />
      </Svg>
    </View>
  );
}
