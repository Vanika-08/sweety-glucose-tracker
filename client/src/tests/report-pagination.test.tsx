import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ReportReadingsTable from "../components/reports/ReportReadingsTable";
import type { ReportReading } from "../types/report.types";

function createReadings(count: number): ReportReading[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `reading-${index + 1}`,
    date: "2026-11-01T00:00:00.000Z",
    slot: "MORNING_FASTING",
    value: 100 + index,
  }));
}

function getVisibleRows() {
  return within(screen.getByRole("table")).getAllByRole("row").length - 1;
}

describe("Report Details Pagination", () => {
  it("displays 10 readings by default", () => {
    render(<ReportReadingsTable readings={createReadings(25)} />);

    expect(getVisibleRows()).toBe(10);
    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByText("25 readings")).toBeInTheDocument();
  });

  it("disables previous button on the first page", () => {
    render(<ReportReadingsTable readings={createReadings(25)} />);

    expect(
      screen.getByRole("button", { name: "Previous page" })
    ).toBeDisabled();
  });

  it("navigates to the next page", async () => {
    const user = userEvent.setup();

    render(<ReportReadingsTable readings={createReadings(25)} />);

    await user.click(
      screen.getByRole("button", { name: "Next page" })
    );

    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    expect(getVisibleRows()).toBe(10);
    expect(screen.getByText("110")).toBeInTheDocument();
    expect(screen.queryByText("100")).not.toBeInTheDocument();
  });

  it("navigates back to the previous page", async () => {
    const user = userEvent.setup();

    render(<ReportReadingsTable readings={createReadings(25)} />);

    await user.click(
      screen.getByRole("button", { name: "Next page" })
    );

    await user.click(
      screen.getByRole("button", { name: "Previous page" })
    );

    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByText("100")).toBeInTheDocument();
  });

  it("displays remaining rows on the last page", async () => {
    const user = userEvent.setup();

    render(<ReportReadingsTable readings={createReadings(25)} />);

    const next = screen.getByRole("button", { name: "Next page" });

    await user.click(next);
    await user.click(next);

    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
    expect(getVisibleRows()).toBe(5);
    expect(next).toBeDisabled();
  });

  it("changes page size and resets to the first page", async () => {
    const user = userEvent.setup();

    render(<ReportReadingsTable readings={createReadings(25)} />);

    await user.click(
      screen.getByRole("button", { name: "Next page" })
    );

    await user.selectOptions(
      screen.getByLabelText("Rows per page:"),
      "5"
    );

    expect(getVisibleRows()).toBe(5);
    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument();
  });

  it("supports displaying 20 readings per page", async () => {
    const user = userEvent.setup();

    render(<ReportReadingsTable readings={createReadings(25)} />);

    await user.selectOptions(
      screen.getByLabelText("Rows per page:"),
      "20"
    );

    expect(getVisibleRows()).toBe(20);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("supports displaying 50 readings per page", async () => {
    const user = userEvent.setup();

    render(<ReportReadingsTable readings={createReadings(60)} />);

    await user.selectOptions(
      screen.getByLabelText("Rows per page:"),
      "50"
    );

    expect(getVisibleRows()).toBe(50);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("hides pagination for four or fewer readings", () => {
    render(<ReportReadingsTable readings={createReadings(4)} />);

    expect(getVisibleRows()).toBe(4);

    expect(
      screen.queryByRole("button", { name: "Next page" })
    ).not.toBeInTheDocument();
  });

  it("displays an empty state without pagination", () => {
    render(<ReportReadingsTable readings={[]} />);

    expect(
      screen.getByText("No readings available")
    ).toBeInTheDocument();

    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Next page" })
    ).not.toBeInTheDocument();
  });
});
