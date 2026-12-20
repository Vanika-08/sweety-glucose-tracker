import api from "./axios";

import type {
  ApiResponse,
  PaginatedResponse,
} from "../types/api.types";

import type {
  Reading,
  CreateReadingInput,
  UpdateReadingInput,
} from "../types/reading.types";

export const readingApi = {
  getReadings: async (page = 1, limit = 10) => {
    const response = await api.get<PaginatedResponse<Reading>>(
      "/readings",
      {
        params: { page, limit },
      }
    );

    return response.data;
  },

  getReadingById: async (id: string) => {
    const response = await api.get<ApiResponse<Reading>>(
      `/readings/${id}`
    );

    return response.data.data;
  },

  createReading: async (data: CreateReadingInput) => {
    const response = await api.post<ApiResponse<Reading>>(
      "/readings",
      data
    );

    return response.data.data;
  },

  updateReading: async (
    id: string,
    data: UpdateReadingInput
  ) => {
    const response = await api.patch<ApiResponse<Reading>>(
      `/readings/${id}`,
      data
    );

    return response.data.data;
  },

  deleteReading: async (id: string) => {
    await api.delete(`/readings/${id}`);
  },
};