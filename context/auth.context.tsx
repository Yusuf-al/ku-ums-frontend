"use client";

import { useUserProfile } from "@/hooks/user.hook";
import {
  type AuthUser,
} from "@/types/auth.types";

import {
  createContext,
  useContext,
  type ReactNode,
} from "react";

interface AuthContextType {
  user: any;
  isPending: boolean;
  isError: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, isPending, isError, isFetching } = useUserProfile();

  const user: any = data?.data;

  const isLoading = isPending || (isError && isFetching);

  return (
    <AuthContext.Provider
      value={{
        user,
        isPending: isLoading,
        isError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}