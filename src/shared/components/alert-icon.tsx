import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { colors } from "@/styles/tokens";

/** The warning sign that goes before every error message (DESIGN.md). */
export function AlertIcon({ size = 16 }: { size?: number }) {
  return (
    // Decorative: the message next to it says everything. The hiding props sit
    // on a View because react-native-svg forwards them to the web <svg> as
    // unknown attributes.
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={size} height={size} viewBox="0 0 16 16">
        <Circle cx={8} cy={8} r={7} fill={colors.danger.DEFAULT} />
        <Path
          d="M8 4.25v4.5M8 11.25v.5"
          stroke={colors.surface}
          strokeWidth={1.75}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}
