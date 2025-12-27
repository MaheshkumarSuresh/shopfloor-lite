import { ChecklistItem } from "../types/checklist";
import { storage } from "./storage";

const KEY = "MAINTENANCE_CHECKLIST";

export const checklistStorage = {
  async getAll(): Promise<ChecklistItem[]> {
    return (await storage.get<ChecklistItem[]>(KEY)) || [];
  },

  async saveAll(items: ChecklistItem[]) {
    await storage.set(KEY, items);
  },

  async upsert(item: ChecklistItem) {
    const all = await this.getAll();
    const updated = all.some((i) => i.id === item.id)
      ? all.map((i) => (i.id === item.id ? item : i))
      : [...all, item];

    await this.saveAll(updated);
  },

  async getByMachine(machineId: string) {
    const all = await this.getAll();
    return all.filter((i) => i.machineId === machineId);
  },
};
