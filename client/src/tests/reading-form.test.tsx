import { describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ReadingForm from "../components/readings/ReadingForm";
import { getTodayDate } from "../utils/date";
import type { Reading } from "../types/reading.types";

const existingReading: Reading = {
  id: "test-reading-id",
  userId: "test-user-id",
  date: "2025-01-15T00:00:00.000Z",
  slot: "AFTER_LUNCH",
  value: 145,
  createdAt: "2025-01-15T00:00:00.000Z",
  updatedAt: "2025-01-15T00:00:00.000Z",
};

function renderForm(reading?: Reading) {
  const onSubmit = vi.fn().mockResolvedValue(undefined);
  const onCancel = vi.fn();
  const onBusyChange = vi.fn();

  render(
    <ReadingForm
      reading={reading}
      onSubmit={onSubmit}
      onCancel={onCancel}
      onBusyChange={onBusyChange}
    />
  );

  return { onSubmit, onCancel, onBusyChange };
}

function glucoseInput() {
  return screen.getByLabelText("Glucose value (mg/dL)");
}

function dateInput() {
  return screen.getByLabelText("Reading date");
}

function slotInput() {
  return screen.getByLabelText("Meal slot");
}

async function submitForm() {
  const user = userEvent.setup();

  await user.click(
    screen.getByRole("button", {
      name: "Save Reading",
    })
  );
}

describe("Glucose Reading Form", () => {
  it("should render the add reading form", () => {
    renderForm();

    expect(dateInput()).toBeInTheDocument();
    expect(slotInput()).toBeInTheDocument();
    expect(glucoseInput()).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Save Reading",
      })
    ).toBeInTheDocument();
  });

  it("should default to today and morning fasting", () => {
    renderForm();

    expect(dateInput()).toHaveValue(getTodayDate());
    expect(slotInput()).toHaveValue("MORNING_FASTING");
  });

  it("should display all four meal slots", () => {
    renderForm();

    expect(
      screen.getAllByRole("option")
    ).toHaveLength(4);
  });

  it("should reject an empty glucose value", async () => {
    const { onSubmit } = renderForm();

    await submitForm();

    expect(
      await screen.findByText(
        "Please enter a valid glucose value."
      )
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reject an empty reading date", async () => {
    const { onSubmit } = renderForm();

    fireEvent.change(dateInput(), {
      target: { value: "" },
    });

    fireEvent.change(glucoseInput(), {
      target: { value: "120" },
    });

    await submitForm();

    expect(
      await screen.findByText("Date is required.")
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reject glucose values below 40", async () => {
    const { onSubmit } = renderForm();

    fireEvent.change(glucoseInput(), {
      target: { value: "39" },
    });

    await submitForm();

    expect(
      await screen.findByText(
        "Glucose value must be at least 40 mg/dL."
      )
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reject glucose values above 600", async () => {
    const { onSubmit } = renderForm();

    fireEvent.change(glucoseInput(), {
      target: { value: "601" },
    });

    await submitForm();

    expect(
      await screen.findByText(
        "Glucose value cannot exceed 600 mg/dL."
      )
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reject decimal glucose values", async () => {
    const { onSubmit } = renderForm();

    fireEvent.change(glucoseInput(), {
      target: { value: "120.5" },
    });

    await submitForm();

    expect(
      await screen.findByText(
        "Glucose value must be a whole number."
      )
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should reject future reading dates", async () => {
    const { onSubmit } = renderForm();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const futureDate = [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, "0"),
      String(tomorrow.getDate()).padStart(2, "0"),
    ].join("-");

    fireEvent.change(dateInput(), {
      target: { value: futureDate },
    });

    fireEvent.change(glucoseInput(), {
      target: { value: "120" },
    });

    await submitForm();

    expect(
      await screen.findByText(
        "Future dates are not allowed."
      )
    ).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("should accept the minimum glucose value of 40", async () => {
    const { onSubmit } = renderForm();

    fireEvent.change(glucoseInput(), {
      target: { value: "40" },
    });

    await submitForm();

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        date: getTodayDate(),
        slot: "MORNING_FASTING",
        value: 40,
      });
    });
  });

  it("should accept the maximum glucose value of 600", async () => {
    const { onSubmit } = renderForm();

    fireEvent.change(glucoseInput(), {
      target: { value: "600" },
    });

    await submitForm();

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        date: getTodayDate(),
        slot: "MORNING_FASTING",
        value: 600,
      });
    });
  });

  it("should submit a valid glucose reading", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm();

    fireEvent.change(dateInput(), {
      target: { value: "2025-02-15" },
    });

    await user.selectOptions(
      slotInput(),
      "AFTER_BREAKFAST"
    );

    await user.type(glucoseInput(), "135");

    await submitForm();

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        date: "2025-02-15",
        slot: "AFTER_BREAKFAST",
        value: 135,
      });
    });
  });

  it("should prefill existing reading details", () => {
    renderForm(existingReading);

    expect(dateInput()).toHaveValue("2025-01-15");
    expect(slotInput()).toHaveValue("AFTER_LUNCH");
    expect(glucoseInput()).toHaveValue(145);

    expect(
      screen.getByRole("button", {
        name: "Update Reading",
      })
    ).toBeInTheDocument();
  });

  it("should submit updated reading details", async () => {
    const user = userEvent.setup();
    const { onSubmit } = renderForm(existingReading);

    await user.clear(glucoseInput());
    await user.type(glucoseInput(), "155");

    await user.click(
      screen.getByRole("button", {
        name: "Update Reading",
      })
    );

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        date: "2025-01-15",
        slot: "AFTER_LUNCH",
        value: 155,
      });
    });
  });

  it("should display duplicate reading errors", async () => {
    const { onSubmit } = renderForm();

    onSubmit.mockRejectedValueOnce(
      new Error(
        "A reading already exists for this date and slot."
      )
    );

    fireEvent.change(glucoseInput(), {
      target: { value: "120" },
    });

    await submitForm();

    expect(
      await screen.findByText(
        "A reading already exists for this date and slot."
      )
    ).toBeInTheDocument();
  });

  it("should call the cancel handler", async () => {
    const user = userEvent.setup();
    const { onCancel, onSubmit } = renderForm();

    await user.click(
      screen.getByRole("button", {
        name: "Cancel",
      })
    );

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
