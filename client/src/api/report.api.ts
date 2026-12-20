import api from "./axios";

import type { ApiResponse } from "../types/api.types";
import type {
  Report,
  ReportType,
} from "../types/report.types";

export const reportApi = {
  getReport: async (
    type: ReportType,
    date: string
  ) => {
    const response = await api.get<ApiResponse<Report>>(
      `/reports/${type}`,
      {
        params: { date },
      }
    );

    return response.data.data;
  },

  getDailyReport: async (date: string) => {
    return reportApi.getReport("daily", date);
  },

  getMTDReport: async (date: string) => {
    return reportApi.getReport("mtd", date);
  },

  getMonthlyReport: async (date: string) => {
    return reportApi.getReport("monthly", date);
  },
};