import { DEMO_ACCOUNTS, STATIC_DEMO_OTP } from '../mock/demoAccounts';
import {
  AuthActionResult,
  AuthUser,
  DemoAccount,
  LoginCredentials,
  RegisterPayload,
} from '../types/auth';
import { UserRole } from '../types/marketplace';
import { removeStorageItem } from '../utils/storage';
import {
  normalizeIndianMobile10,
  sanitizeDigitsOnly,
  validateLoginPayload,
  validateMobileNumber,
  validateMobileOtp,
  validateRegisterPayload,
} from '../utils/validators';
import {
  apiRequest,
  getMobileVerificationToken,
  setAccessToken,
  setMobileVerificationToken,
} from './apiClient';

// Legacy insecure localStorage keys — actively purged so credentials/tokens are never stored in browser storage
const LEGACY_AUTH_SESSION_KEY = 'zbp_auth_session_v1';
const LEGACY_REGISTERED_ACCOUNTS_KEY = 'zbp_registered_accounts_v1';

function purgeLegacyAuthStorage(): void {
  removeStorageItem(LEGACY_AUTH_SESSION_KEY);
  removeStorageItem(LEGACY_REGISTERED_ACCOUNTS_KEY);
}

purgeLegacyAuthStorage();

interface AuthServerResponse {
  success: boolean;
  user?: AuthUser;
  accessToken?: string;
  error?: string;
  blocked?: boolean;
  fieldErrors?: Record<string, string>;
}

interface OtpSendResponse {
  success: boolean;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

interface OtpVerifyResponse {
  success: boolean;
  valid: boolean;
  message?: string;
  error?: string;
  mobileVerificationToken?: string;
  fieldErrors?: Record<string, string>;
}

export const authService = {
  getDemoAccounts(): DemoAccount[] {
    return DEMO_ACCOUNTS;
  },

  getStaticOtp(): string {
    return STATIC_DEMO_OTP;
  },

  async sendMobileOtp(phone: string): Promise<{
    success: boolean;
    message: string;
    fieldErrors?: Record<string, string>;
  }> {
    const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(phone), 10);
    const phoneErr = validateMobileNumber(cleanedPhone);
    if (phoneErr) {
      return {
        success: false,
        message: phoneErr,
        fieldErrors: { phone: phoneErr },
      };
    }

    setMobileVerificationToken(null);
    const res = await apiRequest<OtpSendResponse>('/api/auth/send-otp', {
      method: 'POST',
      body: { phone: cleanedPhone },
    });

    if (!res.ok || !res.data?.success) {
      return {
        success: false,
        message: res.error || 'Could not dispatch mobile verification OTP.',
        fieldErrors: res.fieldErrors,
      };
    }

    return {
      success: true,
      message:
        res.data.message ||
        `Verification OTP sent to +91 ${cleanedPhone}. Use demo code ${STATIC_DEMO_OTP}.`,
    };
  },

  async verifyMobileOtp(
    phone: string,
    otp: string
  ): Promise<{
    valid: boolean;
    message: string;
    fieldErrors?: Record<string, string>;
  }> {
    const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(phone), 10);
    const phoneErr = validateMobileNumber(cleanedPhone);
    if (phoneErr) {
      return { valid: false, message: phoneErr, fieldErrors: { phone: phoneErr } };
    }

    const otpErr = validateMobileOtp(otp);
    if (otpErr) {
      return { valid: false, message: otpErr, fieldErrors: { mobileOtp: otpErr } };
    }

    const res = await apiRequest<OtpVerifyResponse>('/api/auth/verify-otp', {
      method: 'POST',
      body: {
        phone: cleanedPhone,
        otp: otp.trim(),
      },
    });

    if (!res.ok || !res.data?.valid || !res.data.mobileVerificationToken) {
      setMobileVerificationToken(null);
      return {
        valid: false,
        message: res.error || `Invalid Mobile OTP. Enter ${STATIC_DEMO_OTP}.`,
        fieldErrors: res.fieldErrors,
      };
    }

    setMobileVerificationToken(res.data.mobileVerificationToken);
    return {
      valid: true,
      message: res.data.message || `Mobile OTP ${STATIC_DEMO_OTP} verified successfully.`,
    };
  },

  async loginWithCredentials(credentials: LoginCredentials): Promise<AuthActionResult> {
    const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(credentials.phone), 10);
    const validation = validateLoginPayload({
      phone: cleanedPhone,
      password: credentials.password,
    });
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      };
    }

    const res = await apiRequest<AuthServerResponse>('/api/auth/login', {
      method: 'POST',
      body: {
        phone: cleanedPhone,
        password: credentials.password,
      },
    });

    if (!res.ok || !res.data?.success || !res.data.user || !res.data.accessToken) {
      return {
        success: false,
        error: res.error || 'Invalid mobile number or password.',
        fieldErrors: res.fieldErrors,
      };
    }

    setAccessToken(res.data.accessToken);
    return { success: true, user: res.data.user };
  },

  async loginWithDemoRole(role: UserRole): Promise<AuthActionResult> {
    const res = await apiRequest<AuthServerResponse>('/api/auth/demo-login', {
      method: 'POST',
      body: { role },
    });

    if (!res.ok || !res.data?.success || !res.data.user || !res.data.accessToken) {
      return {
        success: false,
        error: res.error || 'Selected demo role could not be authenticated.',
      };
    }

    setAccessToken(res.data.accessToken);
    return { success: true, user: res.data.user };
  },

  async registerUser(payload: RegisterPayload): Promise<AuthActionResult> {
    const normalizedPayload = {
      ...payload,
      email: (payload.email || '').trim().toLowerCase(),
      phone: sanitizeDigitsOnly(normalizeIndianMobile10(payload.phone), 10),
      ageConfirmed: payload.ageConfirmed ?? true,
      consentAccepted: payload.consentAccepted ?? true,
    };

    const validation = validateRegisterPayload(normalizedPayload);
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      };
    }

    const mobileVerificationToken = getMobileVerificationToken();
    if (!payload.otpVerified || !mobileVerificationToken) {
      return {
        success: false,
        error: 'Mobile verification with OTP is required before creating an account.',
        fieldErrors: {
          mobileOtp: 'Mobile verification with OTP is required before creating an account.',
        },
      };
    }

    const res = await apiRequest<AuthServerResponse>('/api/auth/register', {
      method: 'POST',
      body: {
        ...normalizedPayload,
        mobileVerificationToken,
      },
    });

    if (!res.ok || !res.data?.success || !res.data.user || !res.data.accessToken) {
      return {
        success: false,
        error: res.error || 'Could not complete registration.',
        blocked: Boolean(res.data?.blocked),
        fieldErrors: res.fieldErrors,
      };
    }

    setMobileVerificationToken(null);
    setAccessToken(res.data.accessToken);
    return { success: true, user: res.data.user };
  },

  async fetchCurrentUser(): Promise<AuthUser | null> {
    const res = await apiRequest<{ success: boolean; user?: AuthUser }>('/api/auth/me');
    if (!res.ok || !res.data?.user) {
      return null;
    }
    return res.data.user;
  },

  async logout(): Promise<void> {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setAccessToken(null);
      setMobileVerificationToken(null);
      purgeLegacyAuthStorage();
    }
  },
};
