import { Prisma } from "@prisma/client";
import prisma from "../config/prisma";
import { AppError } from "../utils/AppError";
import { toDatabaseDate } from "../utils/date";
import {
  CreateReadingInput,
  UpdateReadingInput,
} from "../validators/reading.validator";

const handleReadingError = (error: unknown): never => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      throw new AppError(
        "A reading already exists for this date and slot.",
        409
      );
    }

    if (error.code === "P2025") {
      throw new AppError("Reading not found.", 404);
    }
  }

  throw error;
};

// Create reading
export const createReading = async (
  userId: string,
  data: CreateReadingInput
) => {
  try {
    return await prisma.reading.create({
      data: {
        userId,
        date: toDatabaseDate(data.date),
        slot: data.slot,
        value: data.value,
      },
    });
  } catch (error) {
    return handleReadingError(error);
  }
};

// Get all readings
export const getReadings = async (
  userId: string,
  page: number = 1,
  limit: number = 10
) => {
  const skip = (page - 1) * limit;

  const [readings, total] = await prisma.$transaction([
    prisma.reading.findMany({
      where: {
        userId,
      },
      orderBy: [
        { date: "desc" },
        { slot: "asc" },
      ],
      skip,
      take: limit,
    }),

    prisma.reading.count({
      where: {
        userId,
      },
    }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    readings,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
};

// Get single reading
export const getReadingById = async (
  userId: string,
  readingId: string
) => {
  const reading = await prisma.reading.findFirst({
    where: {
      id: readingId,
      userId,
    },
  });

  if (!reading) {
    throw new AppError("Reading not found.", 404);
  }

  return reading;
};

// Update reading
export const updateReading = async (
  userId: string,
  readingId: string,
  data: UpdateReadingInput
) => {
  try {
    return await prisma.reading.update({
      where: {
        id: readingId,
        userId,
      },
      data: {
        ...(data.date !== undefined && {
          date: toDatabaseDate(data.date),
        }),

        ...(data.slot !== undefined && {
          slot: data.slot,
        }),

        ...(data.value !== undefined && {
          value: data.value,
        }),
      },
    });
  } catch (error) {
    return handleReadingError(error);
  }
};

// Delete reading
export const deleteReading = async (
  userId: string,
  readingId: string
) => {
  try {
    return await prisma.reading.delete({
      where: {
        id: readingId,
        userId,
      },
    });
  } catch (error) {
    return handleReadingError(error);
  }
};