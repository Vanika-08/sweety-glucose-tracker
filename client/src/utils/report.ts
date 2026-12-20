import type {
  ReportType,
  ReportReading,
} from "../types/report.types";

export const REPORT_TYPES: {
  value: ReportType;
  label: string;
  description: string;
}[] = [
  {
    value: "daily",
    label: "Daily",
    description: "Glucose readings for the selected date.",
  },
  {
    value: "mtd",
    label: "Month-to-Date",
    description:
      "Readings from the first day of the month through the selected date.",
  },
  {
    value: "monthly",
    label: "Previous Month",
    description:
      "Glucose readings for the complete previous calendar month.",
  },
];

export const getDailyAverages = (
  readings: ReportReading[]
) => {
  const grouped = new Map<string, number[]>();

  readings.forEach((reading) => {
    const date = reading.date.slice(0, 10);

    const values = grouped.get(date) ?? [];

    values.push(reading.value);

    grouped.set(date, values);
  });

  return Array.from(grouped.entries())
    .sort(([first], [second]) =>
      first.localeCompare(second)
    )
    .map(([date, values]) => ({
      date,
      average: Number(
        (
          values.reduce((sum, value) => sum + value, 0) /
          values.length
        ).toFixed(1)
      ),
      min: Math.min(...values),
      max: Math.max(...values),
      count: values.length,
    }));
};