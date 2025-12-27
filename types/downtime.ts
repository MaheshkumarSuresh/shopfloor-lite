export interface Downtime {
  id: string;
  machineId: string;
  tenant_id: string;
  reasonCode?: string;
  startTime: number;
  endTime?: number;
  synced: boolean;
}
