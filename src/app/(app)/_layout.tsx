import { Tabs } from "expo-router";
import { View } from "react-native";

import { ManagerHeader } from "@/features/auth";
import { useNoticesTabLabel } from "@/features/contract-notices";
import { colors, fontFamily, fontSize } from "@/styles/tokens";

// The routes of a signed-in sales manager, under the greeting and "Sair", with
// the tabs "Início", "Risco", and "Avisos ({n})". The root layout only opens this group for a
// GERENTE session (Stack.Protected).
export default function AppLayout() {
  const notices = useNoticesTabLabel();

  return (
    <View className="flex-1 bg-background">
      <ManagerHeader />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.brand.DEFAULT,
          tabBarInactiveTintColor: colors.ink.muted,
          // Labels only: the tabs have no icons.
          tabBarIconStyle: { display: "none" },
          tabBarLabelStyle: {
            fontFamily: fontFamily["sans-semibold"][0],
            fontSize: parseInt(String(fontSize.body[0]), 10),
          },
          tabBarStyle: {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{ title: "Início", tabBarAccessibilityLabel: "Início" }}
        />
        <Tabs.Screen
          name="risco"
          options={{ title: "Risco", tabBarAccessibilityLabel: "Risco" }}
        />
        <Tabs.Screen
          name="avisos"
          options={{
            title: notices.title,
            tabBarAccessibilityLabel: notices.accessibilityLabel,
          }}
        />
      </Tabs>
    </View>
  );
}
