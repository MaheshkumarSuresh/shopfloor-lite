export type ChecklistStatus = "DUE" | "OVERDUE" | "DONE";

export interface ChecklistItem {
  id: string;
  machineId: string;
  tenant_id: string;
  title: string;
  status: ChecklistStatus;
  note?: string;
  completedAt?: number;
  synced: boolean;
}
