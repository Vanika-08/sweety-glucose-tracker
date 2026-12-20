import prisma from "../config/prisma";
import {
  toDatabaseDate,
  getMonthStart,
  getPreviousMonthRange,
} from "../utils/date";

const getStatistics = (values: number[]) => {
  if (values.length === 0) {
    return {
      min: null,
      max: null,
      average: null,
      count: 0,
    };
  }

  const sum = values.reduce(
    (total, value) => total + value,
    0
  );

  return {
    min: Math.min(...values),
    max: Math.max(...values),
    average: Number(
      (sum / values.length).toFixed(1)
    ),
    count: values.length,
  };
};

const getRangeReport = async (
  userId: string,
  startDate: string,
  endDate: string
) => {
  const readings = await prisma.reading.findMany({
    where: {
      userId,
      date: {
        gte: toDatabaseDate(startDate),
        lte: toDatabaseDate(endDate),
      },
    },
    select: {
      id: true,
      date: true,
      slot: true,
      value: true,
    },
    orderBy: [
      { date: "asc" },
      { slot: "asc" },
    ],
  });

  const statistics = getStatistics(
    readings.map((reading) => reading.value)
  );

  return {
    startDate,
    endDate,
    statistics,
    readings,
    isEmpty: readings.length === 0,
  };
};

// Daily report
export const getDailyReport = async (
  userId: string,
  date: string
) => {
  return getRangeReport(userId, date, date);
};

// Month-to-date report
export const getMTDReport = async (
  userId: string,
  date: string
) => {
  const startDate = getMonthStart(date);

  return getRangeReport(
    userId,
    startDate,
    date
  );
};

// Previous monthly report
export const getMonthlyReport = async (
  userId: string,
  date: string
) => {
  const { startDate, endDate } =
    getPreviousMonthRange(date);

  return getRangeReport(
    userId,
    startDate,
    endDate
  );
};