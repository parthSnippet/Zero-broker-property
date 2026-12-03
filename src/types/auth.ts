import type { AnandLocality, UserRole, VerificationLevel } from './marketplace.ts';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  locality: AnandLocality;
  verificationLevel: VerificationLevel;
  title: string;
}

export interface DemoAccount extends AuthUser {
  password: string;
  description: string;
  dashboardPath: string;
}

export interface AuthSession {
  user: AuthUser;
  loggedInAt: string;
  otpVerified: boolean;
}

export interface LoginCredentials {
  phone: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email?: string;
  phone: string;
  password: string;
  role: Extract<UserRole, 'seeker' | 'owner'>;
  locality: AnandLocality;
  otpVerified?: boolean;
  ageConfirmed?: boolean;
  consentAccepted?: boolean;
}

export interface AuthActionResult {
  success: boolean;
  user?: AuthUser;
  error?: string;
  blocked?: boolean;
  fieldErrors?: Record<string, string>;
}
