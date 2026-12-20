import {
  Request,
  Response,
  NextFunction,
} from "express";
import * as reportService from "../services/report.service";
import { reportQuerySchema } from "../validators/report.validator";
import { AppError } from "../utils/AppError";

const validateRequest = (req: Request) => {
  if (!req.userId) {
    throw new AppError("Authentication required.", 401);
  }

  const result = reportQuerySchema.safeParse(req.query);

  if (!result.success) {
    throw new AppError(
      result.error.issues[0].message,
      400
    );
  }

  return {
    userId: req.userId,
    date: result.data.date,
  };
};

export const getDailyReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId, date } = validateRequest(req);

    const report = await reportService.getDailyReport(
      userId,
      date
    );

    res.status(200).json({
      success: true,
      message: report.isEmpty
        ? "No readings found for the selected date."
        : "Daily report fetched successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const getMTDReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId, date } = validateRequest(req);

    const report = await reportService.getMTDReport(
      userId,
      date
    );

    res.status(200).json({
      success: true,
      message: report.isEmpty
        ? "No readings found for the selected period."
        : "Month-to-date report fetched successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

export const getMonthlyReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { userId, date } = validateRequest(req);

    const report = await reportService.getMonthlyReport(
      userId,
      date
    );

    res.status(200).json({
      success: true,
      message: report.isEmpty
        ? "No readings found for the previous month."
        : "Monthly report fetched successfully.",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};