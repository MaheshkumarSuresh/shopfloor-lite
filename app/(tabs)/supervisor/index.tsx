import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { alertService } from "../../../services/alertService";
import { alertStorage } from "../../../services/alertStorage";
import { downtimeStorage } from "../../../services/downtimeStorage";
import { KPIs, kpiService } from "../../../services/kpiService";

import { useAuth } from "../../../context/AuthContext";
import { Alert as AlertType } from "../../../types/alert";

export default function SupervisorScreen() {
  const [alerts, setAlerts] = useState<AlertType[]>([]);
  const [kpis, setKpis] = useState<KPIs | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const downtimes = await downtimeStorage.getAll();

    // 🔁 Generate alerts only once from downtimes
    await alertService.syncFromDowntimes(downtimes);

    // 📥 Load persisted alerts
    const storedAlerts = await alertStorage.getAll();

    setAlerts(storedAlerts);
    setKpis(kpiService.calculateForCurrentShift(downtimes));

  };

  const acknowledge = async (alert: AlertType) => {
    if (!user) return;

    await alertService.acknowledge(alert, user.email);
    loadData();
  };

  const clear = async (alert: AlertType) => {
    await alertService.clear(alert);
    loadData();
  };

  const formatMs = (ms: number) =>
    `${Math.round(ms / 1000)} sec`;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Supervisor Dashboard</Text>
      <Text style={{ fontSize: 12, color: "#555", marginBottom: 12 }}>
        Current Shift (Last 8 Hours)
      </Text>


      {/* 📊 KPI SECTION */}
      {kpis && (
        <View style={styles.kpiGrid}>
          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{kpis.totalDowntimes}</Text>
            <Text style={styles.kpiLabel}>Total Downtimes</Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>
              {formatMs(kpis.totalDurationMs)}
            </Text>
            <Text style={styles.kpiLabel}>Total Duration</Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>
              {formatMs(kpis.avgDurationMs)}
            </Text>
            <Text style={styles.kpiLabel}>Avg Duration</Text>
          </View>

          <View style={styles.kpiCard}>
            <Text style={styles.kpiValue}>{kpis.longDowntimes}</Text>
            <Text style={styles.kpiLabel}>Long Downtimes</Text>
          </View>
        </View>
      )}

      {/* 🚨 ALERTS SECTION */}
      <Text style={styles.section}>Alerts</Text>

      {alerts.length === 0 ? (
        <Text style={styles.empty}>No alerts 🎉</Text>
      ) : (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.alertCard}>
              <Text style={styles.alertText}>{item.message}</Text>
              <Text>Status: {item.status}</Text>

              {item.status === "ACKNOWLEDGED" && (
                <Text style={styles.meta}>
                  Acknowledged by {item.acknowledgedBy}
                </Text>
              )}

              <Text style={styles.time}>
                {new Date(item.createdAt).toLocaleString()}
              </Text>

              <View style={styles.actions}>
                {item.status === "CREATED" && (
                  <TouchableOpacity
                    style={styles.btn}
                    onPress={() => acknowledge(item)}
                  >
                    <Text style={styles.btnText}>Acknowledge</Text>
                  </TouchableOpacity>
                )}

                {item.status !== "CLEARED" && (
                  <TouchableOpacity
                    style={[styles.btn, styles.clear]}
                    onPress={() => clear(item)}
                  >
                    <Text style={styles.btnText}>Clear</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 12,
  },
  section: {
    marginTop: 20,
    marginBottom: 8,
    fontWeight: "600",
  },
  empty: {
    color: "#666",
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  kpiCard: {
    width: "48%",
    backgroundColor: "#f1f5f9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  kpiValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  kpiLabel: {
    fontSize: 12,
    color: "#555",
    marginTop: 4,
  },
  alertCard: {
    padding: 12,
    marginBottom: 10,
    backgroundColor: "#fdecea",
    borderRadius: 6,
  },
  alertText: {
    fontWeight: "600",
    color: "#b91c1c",
  },
  meta: {
    fontSize: 12,
    color: "#555",
    marginTop: 4,
  },
  time: {
    marginTop: 4,
    fontSize: 12,
    color: "#555",
  },
  actions: {
    flexDirection: "row",
    marginTop: 8,
  },
  btn: {
    backgroundColor: "#2563eb",
    padding: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  clear: {
    backgroundColor: "#16a34a",
  },
  btnText: {
    color: "#fff",
    fontSize: 12,
  },
});
