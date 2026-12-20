import { Request, Response, NextFunction } from "express";
import * as readingService from "../services/reading.service";
import {
  createReadingSchema,
  updateReadingSchema,
  paginationSchema,
} from "../validators/reading.validator";
import { AppError } from "../utils/AppError";
import { z } from "zod";

const getUserId = (req: Request): string => {
  if (!req.userId) {
    throw new AppError("Authentication required.", 401);
  }

  return req.userId;
};

const getReadingId = (req: Request): string => {
  const result = z.string().uuid().safeParse(req.params.id);

  if (!result.success) {
    throw new AppError("Invalid reading ID.", 400);
  }

  return result.data;
};

export const createReading = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = createReadingSchema.safeParse(req.body);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message, 400);
    }

    const reading = await readingService.createReading(
      getUserId(req),
      result.data
    );

    res.status(201).json({
      success: true,
      message: "Reading added successfully.",
      data: reading,
    });
  } catch (error) {
    next(error);
  }
};

export const getReadings = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = getUserId(req);

    const result = paginationSchema.safeParse(
      req.query
    );

    if (!result.success) {
      throw new AppError(
        result.error.issues[0].message,
        400
      );
    }

    const { page, limit } = result.data;

    const data = await readingService.getReadings(
      userId,
      page,
      limit
    );

    res.status(200).json({
      success: true,
      message: "Readings fetched successfully.",
      data: data.readings,
      pagination: data.pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getReadingById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const reading = await readingService.getReadingById(
      getUserId(req),
      getReadingId(req)
    );

    res.status(200).json({
      success: true,
      data: reading,
    });
  } catch (error) {
    next(error);
  }
};

export const updateReading = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const result = updateReadingSchema.safeParse(req.body);

    if (!result.success) {
      throw new AppError(result.error.issues[0].message, 400);
    }

    const reading = await readingService.updateReading(
      getUserId(req),
      getReadingId(req),
      result.data
    );

    res.status(200).json({
      success: true,
      message: "Reading updated successfully.",
      data: reading,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteReading = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await readingService.deleteReading(
      getUserId(req),
      getReadingId(req)
    );

    res.status(200).json({
      success: true,
      message: "Reading deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};