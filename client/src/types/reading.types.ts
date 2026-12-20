export type GlucoseSlot =
  | "MORNING_FASTING"
  | "AFTER_BREAKFAST"
  | "AFTER_LUNCH"
  | "AFTER_DINNER";

export interface Reading {
  id: string;
  userId: string;
  date: string;
  slot: GlucoseSlot;
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateReadingInput {
  date: string;
  slot: GlucoseSlot;
  value: number;
}

export type UpdateReadingInput = Partial<CreateReadingInput>;