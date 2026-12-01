import Svg, { Circle, Path } from "react-native-svg";

import { colors } from "@/styles/tokens";

/** The warning sign that goes before every error message (DESIGN.md). */
export function AlertIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Circle cx={8} cy={8} r={7} fill={colors.danger.DEFAULT} />
      <Path
        d="M8 4.25v4.5M8 11.25v.5"
        stroke={colors.surface}
        strokeWidth={1.75}
        strokeLinecap="round"
      />
    </Svg>
  );
}
