import { useRouter } from "expo-router";
import { useState } from "react";
import { Button, StyleSheet, Text, TextInput, View } from "react-native";
import { UserRole } from "../../constants/roles";
import { useAuth } from "../../context/AuthContext";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("OPERATOR");

  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email) return;
    await login(email, role);
    router.replace("/(tabs)");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
        autoCapitalize="none"
      />

    <View style={styles.roleRow}>
      <Button
        title="Operator"
        color={role === "OPERATOR" ? "#007AFF" : "#999"}
        onPress={() => setRole("OPERATOR")}
      />
      <Button
        title="Supervisor"
        color={role === "SUPERVISOR" ? "#007AFF" : "#999"}
        onPress={() => setRole("SUPERVISOR")}
      />
  </View>


      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    marginBottom: 16,
    borderRadius: 6,
  },
  roleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
});
