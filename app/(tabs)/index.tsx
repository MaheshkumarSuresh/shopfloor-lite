import { useRouter } from "expo-router";
import { FlatList, StyleSheet, Text, View } from "react-native";

import MachineCard from "../../components/MachineCard";
import { MACHINES } from "../../constants/machines";

export default function TabsHomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Machine Dashboard</Text>

      <FlatList
        data={MACHINES}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MachineCard
            machine={item}
            onPress={() =>
              router.push({
                pathname: "/(tabs)/operator",
                params: { machineId: item.id },
              })
            }
          />
        )}
      />
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 12,
  },
  list: {
    paddingBottom: 16,
  },
});
