export type MachineStatus = "RUN" | "IDLE" | "OFF";

export interface Machine {
  id: string;
  name: string;
  type: "cutter" | "roller" | "packer";
  status: MachineStatus;
}
