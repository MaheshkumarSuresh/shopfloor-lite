import { Downtime } from "../types/downtime";

export interface KPIs {
  totalDowntimes: number;
  totalDurationMs: number;
  avgDurationMs: number;
  longDowntimes: number;
}

const SHIFT_DURATION_MS = 8 * 60 * 60 * 1000; // 8 hours
const LONG_THRESHOLD_MS = 10 * 1000; // 5 minutes

export const kpiService = {
  calculateForCurrentShift(downtimes: Downtime[]): KPIs {
    const now = Date.now();
    const shiftStart = now - SHIFT_DURATION_MS;

    const shiftDowntimes = downtimes.filter(
      (d) =>
        d.endTime &&
        d.startTime >= shiftStart &&
        d.endTime <= now
    );

    const totalDowntimes = shiftDowntimes.length;

    const totalDurationMs = shiftDowntimes.reduce(
      (sum, d) => sum + (d.endTime! - d.startTime),
      0
    );

    const avgDurationMs =
      totalDowntimes === 0
        ? 0
        : Math.round(totalDurationMs / totalDowntimes);

    const longDowntimes = shiftDowntimes.filter(
      (d) => d.endTime! - d.startTime >= LONG_THRESHOLD_MS
    ).length;

    return {
      totalDowntimes,
      totalDurationMs,
      avgDurationMs,
      longDowntimes,
    };
  },
};
