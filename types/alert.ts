export type AlertStatus = "CREATED" | "ACKNOWLEDGED" | "CLEARED";

export interface Alert {
  id: string;
  machineId: string;
  tenant_id: string;
  message: string;
  createdAt: number;

  status: AlertStatus;

  acknowledgedBy?: string;
  acknowledgedAt?: number;
  clearedAt?: number;
}
