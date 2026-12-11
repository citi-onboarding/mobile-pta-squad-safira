import { ActivityIndicator, Pressable, Text } from "react-native";

import { colors } from "@/styles/tokens";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export type ButtonProps = {
  label: string;
  /** What a screen reader reads, when the label alone is not enough. */
  accessibilityLabel?: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
};

// Colors come from the tokens through utility classes (R6) — no hex here.
const container: Record<ButtonVariant, string> = {
  primary: "bg-brand active:bg-brand-dark",
  secondary: "bg-surface border border-brand active:bg-background",
  ghost: "bg-transparent",
};

const label: Record<ButtonVariant, string> = {
  primary: "text-ink-inverse",
  secondary: "text-brand",
  ghost: "text-brand",
};

// The spinner takes a color prop, not a class, so it reads the raw tokens.
const spinner: Record<ButtonVariant, string> = {
  primary: colors.ink.inverse,
  secondary: colors.brand.DEFAULT,
  ghost: colors.brand.DEFAULT,
};

// Disabled looks the same in every variant: a Névoa fill with Ardósia text,
// at full opacity so the text keeps its contrast (DESIGN.md).
const disabledContainer = "bg-disabled";
const disabledLabel = "text-on-disabled";

export function Button({
  label: text,
  accessibilityLabel,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
  testID,
}: ButtonProps) {
  const isInactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? text}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      disabled={isInactive}
      onPress={onPress}
      className={`min-h-12 flex-row items-center justify-center rounded-md px-5 py-3 ${
        disabled ? disabledContainer : container[variant]
      }`}
    >
      {loading ? (
        <ActivityIndicator
          color={disabled ? colors["on-disabled"] : spinner[variant]}
          testID={testID ? `${testID}-loading` : undefined}
        />
      ) : (
        <Text
          className={`font-sans-semibold text-body ${
            disabled ? disabledLabel : label[variant]
          }`}
        >
          {text}
        </Text>
      )}
    </Pressable>
  );
}
