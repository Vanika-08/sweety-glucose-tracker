import api from "./axios";

import type { ApiResponse } from "../types/api.types";

import type {
  AuthResponse,
  LoginInput,
  SignupInput,
  User,
} from "../types/auth.types";

export const authApi = {
  signup: async (data: SignupInput) => {
    const response = await api.post<ApiResponse<AuthResponse>>(
      "/auth/signup",
      data
    );

    return response.data.data;
  },

  login: async (data: LoginInput) => {
    const response = await api.post<ApiResponse<AuthResponse>>(
      "/auth/login",
      data
    );

    return response.data.data;
  },

  getProfile: async () => {
    const response = await api.get<ApiResponse<User>>("/auth/me");

    return response.data.data;
  },
};