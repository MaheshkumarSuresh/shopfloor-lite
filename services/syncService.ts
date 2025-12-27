import { Downtime } from "../types/downtime";
import { downtimeStorage } from "./downtimeStorage";

export const syncService = {
  async syncDowntimes(): Promise<number> {
    const all = await downtimeStorage.getAll();

    const unsynced = all.filter((d) => !d.synced);

    if (unsynced.length === 0) return 0;

    // 🔹 Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const syncedDowntimes: Downtime[] = all.map((d) =>
      d.synced ? d : { ...d, synced: true }
    );

    await downtimeStorage.clear();
    for (const d of syncedDowntimes) {
      await downtimeStorage.add(d);
    }

    return unsynced.length;
  },
};
