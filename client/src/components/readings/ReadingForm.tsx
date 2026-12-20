import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  readingSchema,
  type ReadingFormData,
} from "../../validators/reading.validator";

import type { Reading } from "../../types/reading.types";

import { GLUCOSE_SLOTS } from "../../utils/glucose";
import { getTodayDate } from "../../utils/date";
import { getErrorMessage } from "../../utils/error";

import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import ErrorAlert from "../ui/ErrorAlert";

interface ReadingFormProps {
  reading?: Reading;
  onSubmit: (data: ReadingFormData) => Promise<void>;
  onCancel: () => void;
  onBusyChange?: (isBusy: boolean) => void;
}

export default function ReadingForm({
  reading,
  onSubmit,
  onCancel,
  onBusyChange,
}: ReadingFormProps) {
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ReadingFormData>({
    resolver: zodResolver(readingSchema),

    defaultValues: {
      date: reading?.date.slice(0, 10) ?? getTodayDate(),
      slot: reading?.slot ?? "MORNING_FASTING",
      value: reading?.value,
    },
  });

  const handleFormSubmit = async (
  data: ReadingFormData
) => {
  setServerError("");
  onBusyChange?.(true);

  try {
    await onSubmit(data);
  } catch (error) {
    setServerError(getErrorMessage(error));
  } finally {
    onBusyChange?.(false);
  }
};

  return (
    <form
      noValidate
      onSubmit={handleSubmit(handleFormSubmit)}
      className="space-y-5"
    >
      <ErrorAlert message={serverError} />

      <Input
        label="Reading date"
        type="date"
        max={getTodayDate()}
        error={errors.date?.message}
        {...register("date")}
      />

      <Select
        label="Meal slot"
        error={errors.slot?.message}
        {...register("slot")}
      >
        {GLUCOSE_SLOTS.map((slot) => (
          <option key={slot.value} value={slot.value}>
            {slot.label}
          </option>
        ))}
      </Select>

      <div>
        <Input
          label="Glucose value (mg/dL)"
          type="number"
          placeholder="Enter glucose value"
          min={40}
          max={600}
          step={1}
          error={errors.value?.message}
          {...register("value", {
            valueAsNumber: true,
          })}
        />

        <p className="mt-2 text-xs text-slate-500">
          Enter a whole number between 40 and 600 mg/dL.
        </p>
      </div>

      <div
        className="flex justify-end gap-3
        border-t border-slate-100 pt-5"
      >
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-300
            px-5 py-3 text-sm font-medium text-slate-600
            hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <Button type="submit" isLoading={isSubmitting}>
          {isSubmitting
            ? "Saving..."
            : reading
              ? "Update Reading"
              : "Save Reading"}
        </Button>
      </div>
    </form>
  );
}
