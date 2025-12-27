import { Alert } from "../types/alert";
import { storage } from "./storage";

const KEY = "ALERTS";

export const alertStorage = {
  async getAll(): Promise<Alert[]> {
    return (await storage.get<Alert[]>(KEY)) || [];
  },

  async saveAll(alerts: Alert[]) {
    await storage.set(KEY, alerts);
  },

  async upsert(alert: Alert) {
    const all = await this.getAll();
    const updated = all.some((a) => a.id === alert.id)
      ? all.map((a) => (a.id === alert.id ? alert : a))
      : [...all, alert];

    await this.saveAll(updated);
  },
};
