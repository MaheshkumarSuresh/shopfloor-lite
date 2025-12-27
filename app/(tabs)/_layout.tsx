import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{ title: "Dashboard" }}
      />
      <Tabs.Screen
        name="operator/index"
        options={{ title: "Operator" }}
      />
      <Tabs.Screen
        name="supervisor/index"
        options={{ title: "Supervisor" }}
      />
    </Tabs>
  );
}
