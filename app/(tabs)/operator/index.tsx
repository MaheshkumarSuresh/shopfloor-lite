import * as Crypto from "expo-crypto";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { CHECKLIST_SEED } from "../../../constants/checklists";
import { REASONS } from "../../../constants/reasons";

import { ChecklistItem } from "../../../types/checklist";
import { Downtime } from "../../../types/downtime";

import { useAuth } from "../../../context/AuthContext";
import { useNetwork } from "../../../hooks/useNetwork";

import { checklistStorage } from "../../../services/checklistStorage";
import { downtimeStorage } from "../../../services/downtimeStorage";
import { syncService } from "../../../services/syncService";

export default function OperatorScreen() {
  /* -------------------- ROUTING & CONTEXT -------------------- */
  const { machineId } = useLocalSearchParams<{ machineId?: string }>();
  const { user } = useAuth();
  const { isOnline } = useNetwork();

  /* -------------------- DOWNTIME STATE -------------------- */
  const [currentDowntime, setCurrentDowntime] =
    useState<Downtime | null>(null);
  const [selectedParent, setSelectedParent] = useState<string | null>(null);
  const [selectedChild, setSelectedChild] = useState<string | null>(null);
  const [pendingSync, setPendingSync] = useState(0);

  /* -------------------- CHECKLIST STATE -------------------- */
  const [checklist, setChecklist] = useState<ChecklistItem[]>([]);
  const [note, setNote] = useState("");

  /* -------------------- LOAD PENDING SYNC COUNT -------------------- */
  useEffect(() => {
    loadPendingCount();
  }, []);

  const loadPendingCount = async () => {
    const all = await downtimeStorage.getAll();
    setPendingSync(all.filter((d) => !d.synced).length);
  };

  /* -------------------- AUTO SYNC -------------------- */
  useEffect(() => {
    if (!isOnline || pendingSync === 0) return;
    syncService.syncDowntimes().then(loadPendingCount);
  }, [isOnline]);

  /* -------------------- LOAD CHECKLIST PER MACHINE -------------------- */
  useEffect(() => {
    if (!machineId || !user) return;
    loadChecklist();
  }, [machineId]);

  const loadChecklist = async () => {
    const existing = await checklistStorage.getByMachine(machineId!);

    if (existing.length > 0) {
      setChecklist(existing);
      return;
    }

    const seeded: ChecklistItem[] = CHECKLIST_SEED.map((c) => ({
      id: `${machineId}-${c.id}`,
      machineId: machineId!,
      tenant_id: user!.tenant_id,
      title: c.title,
      status: "DUE",
      synced: false,
    }));

    for (const item of seeded) {
      await checklistStorage.upsert(item);
    }

    setChecklist(seeded);
  };

  /* -------------------- DOWNTIME HANDLERS -------------------- */
  const startDowntime = () => {
    if (!user || !machineId) return;

    setCurrentDowntime({
      id: Crypto.randomUUID(),
      machineId,
      tenant_id: user.tenant_id,
      startTime: Date.now(),
      synced: false,
    });
  };

  const endDowntime = async () => {
    if (!currentDowntime || !selectedChild) {
      Alert.alert("Select Reason", "Please select a downtime reason");
      return;
    }

    const completed: Downtime = {
      ...currentDowntime,
      endTime: Date.now(),
      reasonCode: selectedChild,
    };

    await downtimeStorage.add(completed);

    setCurrentDowntime(null);
    setSelectedParent(null);
    setSelectedChild(null);

    await loadPendingCount();

    Alert.alert("Downtime Saved", "Downtime recorded with reason");
  };

  /* -------------------- CHECKLIST HANDLER -------------------- */
  const markDone = async (item: ChecklistItem) => {
    const updated: ChecklistItem = {
      ...item,
      status: "DONE",
      note,
      completedAt: Date.now(),
      synced: false,
    };

    await checklistStorage.upsert(updated);
    setNote("");
    loadChecklist();
  };

  /* -------------------- UI -------------------- */
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Operator — Machine Actions</Text>

      <Text style={styles.meta}>Machine ID: {machineId ?? "N/A"}</Text>
      <Text style={[styles.meta, { color: isOnline ? "green" : "red" }]}>
        {isOnline
          ? pendingSync > 0
            ? `Online — ${pendingSync} pending`
            : "Online"
          : `Offline — ${pendingSync} pending`}
      </Text>

      {/* -------------------- DOWNTIME SECTION -------------------- */}
      <Text style={styles.section}>Downtime</Text>

      {!currentDowntime ? (
        <Button title="Start Downtime" onPress={startDowntime} />
      ) : (
        <>
          {REASONS.map((r) => (
            <TouchableOpacity
              key={r.code}
              style={[
                styles.option,
                selectedParent === r.code && styles.selected,
              ]}
              onPress={() => {
                setSelectedParent(r.code);
                setSelectedChild(null);
              }}
            >
              <Text>{r.label}</Text>
            </TouchableOpacity>
          ))}

          {selectedParent &&
            REASONS.find((r) => r.code === selectedParent)?.children.map(
              (c) => (
                <TouchableOpacity
                  key={c.code}
                  style={[
                    styles.subOption,
                    selectedChild === c.code && styles.selected,
                  ]}
                  onPress={() => setSelectedChild(c.code)}
                >
                  <Text>{c.label}</Text>
                </TouchableOpacity>
              )
            )}

          <Button title="End Downtime" onPress={endDowntime} />
        </>
      )}

      {/* -------------------- CHECKLIST SECTION -------------------- */}
      <Text style={styles.section}>Maintenance Checklist</Text>

      {checklist.map((item) => (
        <View key={item.id} style={styles.checkItem}>
          <Text style={{ fontWeight: "600" }}>{item.title}</Text>
          <Text>Status: {item.status}</Text>

          {item.status !== "DONE" && (
            <>
              <TextInput
                placeholder="Add note"
                value={note}
                onChangeText={setNote}
                style={styles.input}
              />
              <TouchableOpacity
                style={styles.doneBtn}
                onPress={() => markDone(item)}
              >
                <Text style={{ color: "#fff" }}>Mark Done</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      ))}
    </View>
  );
}

/* -------------------- STYLES -------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 6,
  },
  meta: {
    fontSize: 12,
    marginBottom: 6,
    color: "#555",
  },
  section: {
    marginTop: 20,
    marginBottom: 8,
    fontWeight: "600",
  },
  option: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 6,
  },
  subOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 6,
    marginLeft: 12,
    marginBottom: 6,
  },
  selected: {
    backgroundColor: "#dbeafe",
  },
  checkItem: {
    padding: 12,
    backgroundColor: "#f1f5f9",
    borderRadius: 6,
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 6,
    marginTop: 6,
  },
  doneBtn: {
    marginTop: 6,
    backgroundColor: "green",
    padding: 8,
    borderRadius: 4,
    alignItems: "center",
  },
});
