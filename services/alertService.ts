import { Alert } from "../types/alert";
import { Downtime } from "../types/downtime";
import { alertStorage } from "./alertStorage";

const ALERT_THRESHOLD_MS = 10 * 1000; // 5 minutes

export const alertService = {
  /**
   * Generate alerts from downtimes only once
   * and persist them for lifecycle management
   */
  async syncFromDowntimes(downtimes: Downtime[]): Promise<Alert[]> {
    const existingAlerts = await alertStorage.getAll();
    const existingIds = new Set(existingAlerts.map((a) => a.id));

    const newAlerts: Alert[] = downtimes
      .filter(
        (d) =>
          d.endTime &&
          d.endTime - d.startTime >= ALERT_THRESHOLD_MS &&
          !existingIds.has(d.id)
      )
      .map((d) => ({
        id: d.id, // downtimeId used as alertId
        machineId: d.machineId,
        tenant_id: d.tenant_id,
        message: `Machine ${d.machineId} down for more than 5 minutes`,
        createdAt: d.endTime!,
        status: "CREATED",
      }));

    for (const alert of newAlerts) {
      await alertStorage.upsert(alert);
    }

    return [...existingAlerts, ...newAlerts];
  },

  /**
   * Acknowledge an alert
   */
  async acknowledge(
    alert: Alert,
    userEmail: string
  ): Promise<void> {
    const updated: Alert = {
      ...alert,
      status: "ACKNOWLEDGED",
      acknowledgedBy: userEmail,
      acknowledgedAt: Date.now(),
    };

    await alertStorage.upsert(updated);
  },

  /**
   * Clear an alert
   */
  async clear(alert: Alert): Promise<void> {
    const updated: Alert = {
      ...alert,
      status: "CLEARED",
      clearedAt: Date.now(),
    };

    await alertStorage.upsert(updated);
  },
};
