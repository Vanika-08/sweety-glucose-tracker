import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Activity } from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import DailyMealSlots from "../components/dashboard/DailyMealSlots";
import EmptyState from "../components/ui/EmptyState";
import { getDailyAverages, REPORT_TYPES } from "../utils/report";
import type { ReportReading } from "../types/report.types";

const readings: ReportReading[] = [
  {
    id: "1",
    date: "2026-12-20T00:00:00.000Z",
    slot: "MORNING_FASTING",
    value: 100,
  },
  {
    id: "2",
    date: "2026-12-20T00:00:00.000Z",
    slot: "AFTER_BREAKFAST",
    value: 130,
  },
  {
    id: "3",
    date: "2026-12-20T00:00:00.000Z",
    slot: "AFTER_LUNCH",
    value: 150,
  },
  {
    id: "4",
    date: "2026-12-20T00:00:00.000Z",
    slot: "AFTER_DINNER",
    value: 120,
  },
];

describe("StatCard", () => {
  it("should display the statistic label, value and unit", () => {
    render(
      <StatCard
        label="Average Glucose"
        value={125}
        unit="mg/dL"
        icon={Activity}
      />
    );

    expect(screen.getByText("Average Glucose"))
      .toBeInTheDocument();

    expect(screen.getByText("125"))
      .toBeInTheDocument();

    expect(screen.getByText("mg/dL"))
      .toBeInTheDocument();
  });

  it("should display a placeholder for missing statistics", () => {
    render(
      <StatCard
        label="Average Glucose"
        value={null}
        unit="mg/dL"
        icon={Activity}
      />
    );

    expect(screen.getByText("—"))
      .toBeInTheDocument();

    expect(screen.queryByText("mg/dL"))
      .not.toBeInTheDocument();
  });

  it("should correctly display a zero value", () => {
    render(
      <StatCard
        label="Total Readings"
        value={0}
        icon={Activity}
      />
    );

    expect(screen.getByText("0"))
      .toBeInTheDocument();
  });

  it("should display the optional description", () => {
    render(
      <StatCard
        label="Minimum Glucose"
        value={100}
        icon={Activity}
        description="Lowest recorded value"
      />
    );

    expect(screen.getByText("Lowest recorded value"))
      .toBeInTheDocument();
  });
});

describe("DailyMealSlots", () => {
  it("should display all four meal slots", () => {
    render(<DailyMealSlots readings={[]} />);

    expect(screen.getByText("Morning (Fasting)"))
      .toBeInTheDocument();

    expect(screen.getByText("After Breakfast"))
      .toBeInTheDocument();

    expect(screen.getByText("After Lunch"))
      .toBeInTheDocument();

    expect(screen.getByText("After Dinner"))
      .toBeInTheDocument();
  });

  it("should display zero completed readings", () => {
    render(<DailyMealSlots readings={[]} />);

    expect(screen.getByText("0/4"))
      .toBeInTheDocument();

    expect(screen.getAllByText("Not recorded"))
      .toHaveLength(4);
  });

  it("should display partially completed readings", () => {
    render(
      <DailyMealSlots readings={readings.slice(0, 2)} />
    );

    expect(screen.getByText("2/4"))
      .toBeInTheDocument();

    expect(screen.getAllByText("Recorded"))
      .toHaveLength(2);

    expect(screen.getAllByText("Not recorded"))
      .toHaveLength(2);
  });

  it("should display all four completed readings", () => {
    render(<DailyMealSlots readings={readings} />);

    expect(screen.getByText("4/4"))
      .toBeInTheDocument();

    expect(screen.getAllByText("Recorded"))
      .toHaveLength(4);

    expect(screen.queryByText("Not recorded"))
      .not.toBeInTheDocument();
  });

  it("should display the recorded glucose values", () => {
    render(<DailyMealSlots readings={readings} />);

    for (const reading of readings) {
      expect(screen.getByText(String(reading.value)))
        .toBeInTheDocument();
    }

    expect(screen.getAllByText("mg/dL"))
      .toHaveLength(4);
  });
});

describe("EmptyState", () => {
  it("should display the empty state title and description", () => {
    render(
      <EmptyState
        title="No readings found"
        description="Add your first glucose reading."
      />
    );

    expect(
      screen.getByRole("heading", {
        name: "No readings found",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("Add your first glucose reading.")
    ).toBeInTheDocument();
  });

  it("should support an optional action button", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();

    render(
      <EmptyState
        title="No readings found"
        description="Add a reading to get started."
        action={
          <button onClick={onAdd}>
            Add Reading
          </button>
        }
      />
    );

    await user.click(
      screen.getByRole("button", {
        name: "Add Reading",
      })
    );

    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});

describe("Report utilities", () => {
  it("should return an empty array for no readings", () => {
    expect(getDailyAverages([])).toEqual([]);
  });

  it("should calculate daily statistics correctly", () => {
    expect(getDailyAverages(readings)).toEqual([
      {
        date: "2026-12-20",
        average: 125,
        min: 100,
        max: 150,
        count: 4,
      },
    ]);
  });

  it("should group by date, sort and round averages", () => {
    const mixedReadings: ReportReading[] = [
      {
        id: "5",
        date: "2026-12-21T00:00:00.000Z",
        slot: "MORNING_FASTING",
        value: 110,
      },
      ...readings.slice(0, 3),
    ];

    expect(getDailyAverages(mixedReadings)).toEqual([
      {
        date: "2026-12-20",
        average: 126.7,
        min: 100,
        max: 150,
        count: 3,
      },
      {
        date: "2026-12-21",
        average: 110,
        min: 110,
        max: 110,
        count: 1,
      },
    ]);
  });

  it("should support all three report types", () => {
    expect(
      REPORT_TYPES.map((report) => report.value)
    ).toEqual(["daily", "mtd", "monthly"]);
  });
});
