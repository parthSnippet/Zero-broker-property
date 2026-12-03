import { DEMO_ACCOUNTS, STATIC_DEMO_OTP } from '../mock/demoAccounts';
import { AuthUser } from '../types/auth';
import { AnandLocality, UserRole } from '../types/marketplace';
import {
  sanitizeDigitsOnly,
  sanitizeText,
  validateAppealPayload,
  validateChatMessagePayload,
  validateContactPayload,
  validateEmail,
  validateEmailOtp,
  validateEnquiryPayload,
  validateFieldResultPayload,
  validateLoginPayload,
  validateModerationNotePayload,
  validatePropertyPayload,
  validateRegisterPayload,
  validateReportPayload,
  validateReviewPayload,
  validateRoommateProfilePayload,
  validateSeoSettingsPayload,
  validateTicketPayload,
  validateVisitPayload,
} from '../utils/validators';
import type { ApiResponse } from './apiClient';

interface StaticUserRecord {
  user: AuthUser;
  password: string;
}

const staticUsersByEmail = new Map<string, StaticUserRecord>();
const staticSessionByToken = new Map<string, AuthUser>();
const staticVerifiedEmails = new Set<string>();

for (const acc of DEMO_ACCOUNTS) {
  staticUsersByEmail.set(acc.email.toLowerCase(), {
    password: acc.password,
    user: {
      id: acc.id,
      name: acc.name,
      email: acc.email.toLowerCase(),
      phone: acc.phone,
      role: acc.role,
      locality: acc.locality,
      verificationLevel: acc.verificationLevel,
      title: acc.title,
    },
  });
}

function createStaticToken(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function fail<T>(
  status: number,
  error: string,
  fieldErrors?: Record<string, string>,
  extraData?: Record<string, unknown>
): ApiResponse<T> {
  return {
    ok: false,
    status,
    error,
    fieldErrors,
    data: ({ success: false, error, fieldErrors, ...(extraData || {}) } as unknown) as T,
  };
}

function succeed<T>(data: Record<string, unknown>, status = 200): ApiResponse<T> {
  return {
    ok: true,
    status,
    data: data as T,
  };
}

export function handleStaticApiRequest<T = Record<string, unknown>>(
  rawPath: string,
  method: string,
  body: unknown,
  accessToken: string | null
): ApiResponse<T> {
  const path = rawPath.split('?')[0];
  const upperMethod = method.toUpperCase();
  const payload = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;

  if (path === '/api/health' && upperMethod === 'GET') {
    return succeed({ ok: true, status: 'healthy', mode: 'static' });
  }

  if (path === '/api/auth/send-otp' && upperMethod === 'POST') {
    const email = typeof payload.email === 'string' ? payload.email : '';
    const emailErr = validateEmail(email);
    if (emailErr) {
      return fail(400, emailErr, { email: emailErr });
    }
    const normalized = email.trim().toLowerCase();
    staticVerifiedEmails.delete(normalized);
    return succeed({
      success: true,
      message: `Verification OTP sent to ${normalized}. Use demo code ${STATIC_DEMO_OTP}.`,
    });
  }

  if (path === '/api/auth/verify-otp' && upperMethod === 'POST') {
    const email = typeof payload.email === 'string' ? payload.email : '';
    const otp = typeof payload.otp === 'string' ? payload.otp : '';
    const emailErr = validateEmail(email);
    if (emailErr) {
      return fail(400, emailErr, { email: emailErr }, { valid: false });
    }
    const otpErr = validateEmailOtp(otp);
    if (otpErr) {
      return fail(400, otpErr, { emailOtp: otpErr }, { valid: false });
    }
    if (otp.trim() !== STATIC_DEMO_OTP) {
      return fail(
        400,
        `Invalid Email OTP. Enter ${STATIC_DEMO_OTP}.`,
        { emailOtp: `Invalid Email OTP. Enter ${STATIC_DEMO_OTP}.` },
        { valid: false }
      );
    }
    const normalized = email.trim().toLowerCase();
    staticVerifiedEmails.add(normalized);
    return succeed({
      success: true,
      valid: true,
      message: `Email OTP ${STATIC_DEMO_OTP} verified successfully.`,
      emailVerificationToken: `static-otp-${normalized}`,
    });
  }

  if (path === '/api/auth/register' && upperMethod === 'POST') {
    const validation = validateRegisterPayload(payload);
    if (!validation.valid) {
      return fail(400, validation.error || 'Invalid registration data.', validation.fieldErrors);
    }

    const normalizedEmail = String(payload.email).trim().toLowerCase();
    const cleanedPhone = sanitizeDigitsOnly(String(payload.phone), 10);
    const verificationToken =
      typeof payload.emailVerificationToken === 'string' ? payload.emailVerificationToken : '';

    if (
      !staticVerifiedEmails.has(normalizedEmail) &&
      verificationToken !== `static-otp-${normalizedEmail}`
    ) {
      return fail(403, 'Email verification with OTP is required before creating an account.', {
        emailOtp: 'Email verification with OTP is required before creating an account.',
      });
    }

    if (cleanedPhone === '9999900000') {
      return fail(
        403,
        'This mobile number is restricted under the No-Broker Policy.',
        { phone: 'Number restricted under No-Broker Policy.' },
        { blocked: true }
      );
    }

    if (staticUsersByEmail.has(normalizedEmail)) {
      return fail(409, 'An account with this email already exists. Please sign in instead.', {
        email: 'This email address is already registered.',
      });
    }

    const role: 'seeker' | 'owner' = payload.role === 'owner' ? 'owner' : 'seeker';
    const idPrefix = role === 'owner' ? 'OWN' : 'USR';
    const user: AuthUser = {
      id: `${idPrefix}-${Math.floor(500 + Math.random() * 450)}`,
      name: sanitizeText(payload.name, 100),
      email: normalizedEmail,
      phone: `+91 ${cleanedPhone}`,
      role,
      locality: payload.locality as AnandLocality,
      verificationLevel: 'L1',
      title:
        role === 'owner'
          ? 'Property Owner · Direct Landlord'
          : 'Property Seeker · Anand Resident',
    };

    staticUsersByEmail.set(normalizedEmail, {
      user,
      password: String(payload.password),
    });
    staticVerifiedEmails.delete(normalizedEmail);

    const token = createStaticToken('static-session');
    staticSessionByToken.set(token, user);

    return succeed({ success: true, user, accessToken: token }, 201);
  }

  if (path === '/api/auth/login' && upperMethod === 'POST') {
    const validation = validateLoginPayload(payload);
    if (!validation.valid) {
      return fail(400, validation.error || 'Invalid credentials.', validation.fieldErrors);
    }
    const normalizedEmail = String(payload.email).trim().toLowerCase();
    const record = staticUsersByEmail.get(normalizedEmail);
    if (!record || record.password !== String(payload.password)) {
      return fail(
        401,
        'Invalid email or password. Use one of the demo accounts listed on this page.'
      );
    }
    const token = createStaticToken('static-session');
    staticSessionByToken.set(token, record.user);
    return succeed({ success: true, user: record.user, accessToken: token });
  }

  if (path === '/api/auth/demo-login' && upperMethod === 'POST') {
    const role = payload.role as UserRole;
    const demoAcc = DEMO_ACCOUNTS.find((a) => a.role === role);
    const record = demoAcc ? staticUsersByEmail.get(demoAcc.email.toLowerCase()) : undefined;
    if (!record) {
      return fail(404, 'Selected demo role was not found.');
    }
    const token = createStaticToken('static-session');
    staticSessionByToken.set(token, record.user);
    return succeed({ success: true, user: record.user, accessToken: token });
  }

  if (path === '/api/auth/me' && upperMethod === 'GET') {
    const user = accessToken ? staticSessionByToken.get(accessToken) : undefined;
    if (!user) {
      return fail(401, 'Session expired or invalid. Please sign in again.');
    }
    return succeed({ success: true, user });
  }

  if (path === '/api/auth/logout' && upperMethod === 'POST') {
    if (accessToken) {
      staticSessionByToken.delete(accessToken);
    }
    return succeed({ success: true });
  }

  if (path === '/api/contact' && upperMethod === 'POST') {
    const v = validateContactPayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid contact payload.', v.fieldErrors);
  }

  if (path === '/api/reports' && upperMethod === 'POST') {
    const v = validateReportPayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid report payload.', v.fieldErrors);
  }

  if (path === '/api/appeals' && upperMethod === 'POST') {
    const v = validateAppealPayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid appeal payload.', v.fieldErrors);
  }

  if (path === '/api/properties' && upperMethod === 'GET') {
    const user = accessToken ? staticSessionByToken.get(accessToken) : undefined;
    return succeed({
      success: true,
      authenticated: Boolean(user),
      properties: [],
    });
  }

  if (path === '/api/properties' && upperMethod === 'POST') {
    const v = validatePropertyPayload(payload, { isDraft: payload.approvalStatus === 'Draft' });
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid property data.', v.fieldErrors);
  }

  if (path.startsWith('/api/properties/') && upperMethod === 'PUT') {
    const v = validatePropertyPayload(payload, { isDraft: payload.approvalStatus === 'Draft' });
    return v.valid ? succeed({ success: true }) : fail(400, v.error || 'Invalid property data.', v.fieldErrors);
  }

  if (path.startsWith('/api/properties/') && upperMethod === 'DELETE') {
    return succeed({ success: true });
  }

  if (path === '/api/enquiries' && upperMethod === 'POST') {
    const v = validateEnquiryPayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid enquiry.', v.fieldErrors);
  }

  if (path.startsWith('/api/enquiries/') && path.endsWith('/messages') && upperMethod === 'POST') {
    const v = validateChatMessagePayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid message.', v.fieldErrors);
  }

  if (path === '/api/visits' && upperMethod === 'POST') {
    const v = validateVisitPayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid visit.', v.fieldErrors);
  }

  if (path === '/api/roommates/profile' && upperMethod === 'PUT') {
    const v = validateRoommateProfilePayload(payload);
    return v.valid ? succeed({ success: true }) : fail(400, v.error || 'Invalid roommate profile.', v.fieldErrors);
  }

  if (path === '/api/reviews' && upperMethod === 'POST') {
    const v = validateReviewPayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid review.', v.fieldErrors);
  }

  if (path === '/api/tickets' && upperMethod === 'POST') {
    const v = validateTicketPayload(payload);
    return v.valid ? succeed({ success: true }, 201) : fail(400, v.error || 'Invalid support ticket.', v.fieldErrors);
  }

  if (path === '/api/admin/settings/seo' && upperMethod === 'PUT') {
    const v = validateSeoSettingsPayload(payload);
    return v.valid ? succeed({ success: true }) : fail(400, v.error || 'Invalid SEO settings.', v.fieldErrors);
  }

  if (path.startsWith('/api/admin/') && upperMethod === 'PATCH') {
    const note =
      typeof payload.note === 'string'
        ? payload.note
        : typeof payload.riskNote === 'string'
        ? payload.riskNote
        : typeof payload.adminReply === 'string'
        ? payload.adminReply
        : 'Updated by Admin';
    const v = validateModerationNotePayload({ note }, 'Note');
    return v.valid ? succeed({ success: true }) : fail(400, v.error || 'Invalid note.', v.fieldErrors);
  }

  if (path.startsWith('/api/agent/visits/') && path.endsWith('/result') && upperMethod === 'POST') {
    const v = validateFieldResultPayload(payload);
    return v.valid ? succeed({ success: true }) : fail(400, v.error || 'Invalid field visit result.', v.fieldErrors);
  }

  if (path === '/api/demo/reset' && upperMethod === 'POST') {
    return succeed({ success: true });
  }

  return succeed({ success: true });
}
