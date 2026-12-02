/**
 * Metro turns an `.svg` import into a component (react-native-svg-transformer);
 * Jest does not run that transformer. This stand-in renders a plain view with
 * the props it receives, so a test can still find the image by its label.
 */
import { View, type ViewProps } from "react-native";

export default function SvgMock(props: ViewProps) {
  return <View {...props} />;
}
