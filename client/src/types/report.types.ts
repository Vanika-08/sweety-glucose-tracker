import type { GlucoseSlot } from "./reading.types";

export type ReportType = "daily" | "mtd" | "monthly";

export interface ReportStatistics {
  min: number | null;
  max: number | null;
  average: number | null;
  count: number;
}

export interface ReportReading {
  id: string;
  date: string;
  slot: GlucoseSlot;
  value: number;
}

export interface Report {
  startDate: string;
  endDate: string;
  statistics: ReportStatistics;
  readings: ReportReading[];
  isEmpty: boolean;
}