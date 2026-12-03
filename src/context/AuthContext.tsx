import React, { createContext, useContext, useState } from 'react';
import { authService } from '../services/authService';
import {
  AuthActionResult,
  AuthUser,
  LoginCredentials,
  RegisterPayload,
} from '../types/auth';
import { UserRole } from '../types/marketplace';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<AuthActionResult>;
  demoLogin: (role: UserRole) => Promise<AuthActionResult>;
  register: (payload: RegisterPayload) => Promise<AuthActionResult>;
  sendMobileOtp: (phone: string) => Promise<{
    success: boolean;
    message: string;
    fieldErrors?: Record<string, string>;
  }>;
  verifyMobileOtp: (
    phone: string,
    otp: string
  ) => Promise<{
    valid: boolean;
    message: string;
    fieldErrors?: Record<string, string>;
  }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // User and bearer token reside in memory only; never persisted to localStorage
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = async (credentials: LoginCredentials): Promise<AuthActionResult> => {
    setIsLoading(true);
    try {
      const result = await authService.loginWithCredentials(credentials);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  const demoLogin = async (role: UserRole): Promise<AuthActionResult> => {
    setIsLoading(true);
    try {
      const result = await authService.loginWithDemoRole(role);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: RegisterPayload): Promise<AuthActionResult> => {
    setIsLoading(true);
    try {
      const result = await authService.registerUser(payload);
      if (result.success && result.user) {
        setUser(result.user);
      }
      return result;
    } finally {
      setIsLoading(false);
    }
  };

  const sendMobileOtp = async (phone: string) => {
    return authService.sendMobileOtp(phone);
  };

  const verifyMobileOtp = async (phone: string, otp: string) => {
    return authService.verifyMobileOtp(phone, otp);
  };

  const logout = () => {
    void authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        demoLogin,
        register,
        sendMobileOtp,
        verifyMobileOtp,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
