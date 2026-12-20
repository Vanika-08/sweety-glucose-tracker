import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios";

import { AuthContext } from "./auth-context";
import { authApi } from "../api/auth.api";

import type {
  User,
  LoginInput,
  SignupInput,
} from "../types/auth.types";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      const token = localStorage.getItem("sweety_token");

      if (!token) {
        if (active) setIsLoading(false);
        return;
      }

      try {
        const profile = await authApi.getProfile();

        if (active) {
          setUser(profile);
        }
      } catch (error) {
        if (active) {
          if (
            axios.isAxiosError(error) &&
            [401, 404].includes(error.response?.status ?? 0)
          ) {
            localStorage.removeItem("sweety_token");
          }

          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    void initializeAuth();

    return () => {
      active = false;
    };
  }, []);

  const login = async (data: LoginInput) => {
    const response = await authApi.login(data);

    localStorage.setItem("sweety_token", response.token);
    setUser(response.user);
  };

  const signup = async (data: SignupInput) => {
    const response = await authApi.signup(data);

    localStorage.setItem("sweety_token", response.token);
    setUser(response.user);
  };

  const logout = () => {
    localStorage.removeItem("sweety_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}