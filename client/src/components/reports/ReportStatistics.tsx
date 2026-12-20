import {
  Activity,
  ArrowDown,
  ArrowUp,
  Droplets,
} from "lucide-react";

import type {
  ReportStatistics as Statistics,
} from "../../types/report.types";

import StatCard from "../dashboard/StatCard";

interface ReportStatisticsProps {
  statistics: Statistics;
}

export default function ReportStatistics({
  statistics,
}: ReportStatisticsProps) {
  return (
    <div className="grid grid-cols-1 gap-4
      sm:grid-cols-2 xl:grid-cols-4">

      <StatCard
        label="Average Glucose"
        value={
          statistics.average !== null
            ? statistics.average.toFixed(1)
            : null
        }
        unit="mg/dL"
        icon={Activity}
        description="Average for selected period"
        variant="teal"
      />

      <StatCard
        label="Total Readings"
        value={statistics.count}
        icon={Droplets}
        description="Recorded measurements"
        variant="blue"
      />

      <StatCard
        label="Minimum Glucose"
        value={statistics.min}
        unit="mg/dL"
        icon={ArrowDown}
        description="Lowest recorded value"
        variant="purple"
      />

      <StatCard
        label="Maximum Glucose"
        value={statistics.max}
        unit="mg/dL"
        icon={ArrowUp}
        description="Highest recorded value"
        variant="amber"
      />
    </div>
  );
}