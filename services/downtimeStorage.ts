import { STORAGE_KEYS } from "../constants/storageKeys";
import { Downtime } from "../types/downtime";
import { storage } from "./storage";

export const downtimeStorage = {
  async getAll(): Promise<Downtime[]> {
    return (await storage.get<Downtime[]>(STORAGE_KEYS.DOWNTIME_QUEUE)) || [];
  },

  async add(downtime: Downtime) {
    const existing = await this.getAll();
    await storage.set(STORAGE_KEYS.DOWNTIME_QUEUE, [
      ...existing,
      downtime,
    ]);
  },

  async clear() {
    await storage.set(STORAGE_KEYS.DOWNTIME_QUEUE, []);
  },
};
