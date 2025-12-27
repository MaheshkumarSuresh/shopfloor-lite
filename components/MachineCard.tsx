import { Pressable, StyleSheet, Text, View } from "react-native";
import { Machine } from "../types/machine";

interface Props {
  machine: Machine;
  onPress: () => void;
}

export default function MachineCard({ machine, onPress }: Props) {
  return (
    <Pressable onPress={onPress}>
      <View style={styles.card}>
        <View>
          <Text style={styles.name}>{machine.name}</Text>
          <Text style={styles.type}>{machine.type.toUpperCase()}</Text>
        </View>

        <View style={[styles.status, styles[machine.status]]}>
          <Text style={styles.statusText}>{machine.status}</Text>
        </View>
      </View>
    </Pressable>
  );
}


const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    marginVertical: 8,
    backgroundColor: "#ffffff",
    borderRadius: 8,
    elevation: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
  },
  type: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
  },
  status: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  RUN: {
    backgroundColor: "#2ecc71",
  },
  IDLE: {
    backgroundColor: "#f1c40f",
  },
  OFF: {
    backgroundColor: "#e74c3c",
  },
});
