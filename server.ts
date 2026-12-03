import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { DEMO_ACCOUNTS, STATIC_DEMO_OTP } from './src/mock/demoAccounts.ts';
import { INITIAL_PROPERTIES } from './src/data/mockData.ts';
import { sanitizePropertyForPublic } from './src/services/propertyService.ts';
import { resolveSeoForRoute } from './src/seo/resolveSeo.ts';
import { injectSeoIntoHtml } from './src/seo/htmlInjector.ts';
import {
  buildSitemapEntries,
  renderRobotsTxt,
  renderSitemapXml,
  type DynamicSitemapRoute,
} from './src/seo/sitemap.ts';
import type { AuthUser } from './src/types/auth.ts';
import type { AnandLocality, Property, UserRole } from './src/types/marketplace.ts';
import {
  normalizeIndianMobile10,
  sanitizeDigitsOnly,
  sanitizeText,
  validateAppealPayload,
  validateChatMessagePayload,
  validateContactPayload,
  validateEnquiryPayload,
  validateFieldResultPayload,
  validateLoginPayload,
  validateMobileNumber,
  validateMobileOtp,
  validateModerationNotePayload,
  validatePropertyPayload,
  validateRegisterPayload,
  validateReportPayload,
  validateReviewPayload,
  validateRoommateProfilePayload,
  validateSeoSettingsPayload,
  validateTicketPayload,
  validateVisitPayload,
} from './src/utils/validators.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface ServerUserRecord extends AuthUser {
  passwordHash: string;
  status: 'Active' | 'Flagged' | 'Blocked';
}

interface OtpRecord {
  code: string;
  expiresAt: number;
  attempts: number;
  verified: boolean;
}

interface TokenPayload {
  sub: string;
  role: UserRole;
  purpose: 'session' | 'mobile_otp';
  phone?: string;
  email?: string;
  jti: string;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  authUser?: AuthUser;
  authTokenJti?: string;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function signToken(payload: Omit<TokenPayload, 'jti' | 'exp'>, ttlSeconds: number): string {
  const fullPayload: TokenPayload = {
    ...payload,
    jti: crypto.randomUUID(),
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = base64UrlEncode(JSON.stringify(fullPayload));
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function toPublicUser(record: ServerUserRecord): AuthUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    role: record.role,
    locality: record.locality,
    verificationLevel: record.verificationLevel,
    title: record.title,
  };
}

// In-memory server stores (seeded at boot with scrypt password hashes)
const usersByPhone = new Map<string, ServerUserRecord>();
const usersByEmail = new Map<string, ServerUserRecord>();
const usersById = new Map<string, ServerUserRecord>();
const otpStore = new Map<string, OtpRecord>();
const revokedTokenJtis = new Set<string>();
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();
let propertiesStore: Property[] = INITIAL_PROPERTIES.map((p) => ({
  ...p,
  images: [...p.images],
  amenities: [...p.amenities],
  houseRules: [...p.houseRules],
}));
const dynamicSitemapRoutes = new Map<string, DynamicSitemapRoute>();

for (const acc of DEMO_ACCOUNTS) {
  const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(acc.phone), 10);
  const rec: ServerUserRecord = {
    id: acc.id,
    name: acc.name,
    email: acc.email.toLowerCase(),
    phone: acc.phone,
    role: acc.role,
    locality: acc.locality,
    verificationLevel: acc.verificationLevel,
    title: acc.title,
    passwordHash: hashPassword(acc.password),
    status: 'Active',
  };
  usersByPhone.set(cleanedPhone, rec);
  if (rec.email) {
    usersByEmail.set(rec.email, rec);
  }
  usersById.set(rec.id, rec);
}

function authRateLimiter(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const bucket = rateLimitBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  if (bucket.count >= 45) {
    res.status(429).json({
      success: false,
      error: 'Too many authentication attempts. Please wait a minute and try again.',
    });
    return;
  }
  bucket.count += 1;
  next();
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (token) {
    const payload = verifyToken(token);
    if (payload && payload.purpose === 'session' && !revokedTokenJtis.has(payload.jti)) {
      const user = usersById.get(payload.sub);
      if (user && user.status !== 'Blocked') {
        req.authUser = toPublicUser(user);
        req.authTokenJti = payload.jti;
      }
    }
  }
  next();
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in to perform this action.',
    });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.purpose !== 'session' || revokedTokenJtis.has(payload.jti)) {
    res.status(401).json({
      success: false,
      error: 'Session expired or invalid. Please sign in again.',
    });
    return;
  }
  const user = usersById.get(payload.sub);
  if (!user || user.status === 'Blocked') {
    res.status(403).json({
      success: false,
      error: 'Account access is restricted or no longer active.',
    });
    return;
  }
  req.authUser = toPublicUser(user);
  req.authTokenJti = payload.jti;
  next();
}

function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.authUser) {
      res.status(401).json({
        success: false,
        error: 'Authentication required.',
      });
      return;
    }
    if (!allowedRoles.includes(req.authUser.role)) {
      res.status(403).json({
        success: false,
        error: `Forbidden: requires ${allowedRoles.join(' or ')} role permissions.`,
      });
      return;
    }
    next();
  };
}

function resolveRequestOrigin(req: Request): string | undefined {
  const configured = process.env.APP_URL?.trim();
  if (configured && configured !== 'MY_APP_URL' && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const forwardedProto = req.headers['x-forwarded-proto'];
  const proto =
    typeof forwardedProto === 'string'
      ? forwardedProto.split(',')[0].trim()
      : req.protocol || 'http';
  const host = req.get('host');
  return host ? `${proto}://${host}` : undefined;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers (iframe-compatible: no X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '120kb' }));

  // Handle malformed JSON payloads cleanly
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        success: false,
        error: 'Malformed JSON request body.',
      });
      return;
    }
    next(err);
  });

  // ============================================================
  // AUTH & MOBILE OTP ENDPOINTS (Server-Side Validation + Crypto)
  // ============================================================

  app.post('/api/auth/send-otp', authRateLimiter, (req, res) => {
    const phoneInput = typeof req.body?.phone === 'string' ? req.body.phone : '';
    const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(phoneInput), 10);
    const phoneErr = /[a-zA-Z]/.test(phoneInput)
      ? 'Mobile number must contain numbers only (no letters or special characters).'
      : validateMobileNumber(cleanedPhone);
    if (phoneErr) {
      res.status(400).json({
        success: false,
        error: phoneErr,
        fieldErrors: { phone: phoneErr },
      });
      return;
    }

    otpStore.set(cleanedPhone, {
      code: STATIC_DEMO_OTP,
      expiresAt: Date.now() + 10 * 60 * 1000,
      attempts: 0,
      verified: false,
    });

    res.json({
      success: true,
      message: `Verification OTP sent to +91 ${cleanedPhone}. Use demo code ${STATIC_DEMO_OTP}.`,
    });
  });

  app.post('/api/auth/verify-otp', authRateLimiter, (req, res) => {
    const phoneInput = typeof req.body?.phone === 'string' ? req.body.phone : '';
    const otpInput = typeof req.body?.otp === 'string' ? req.body.otp : '';

    const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(phoneInput), 10);
    const phoneErr = /[a-zA-Z]/.test(phoneInput)
      ? 'Mobile number must contain numbers only (no letters or special characters).'
      : validateMobileNumber(cleanedPhone);
    if (phoneErr) {
      res.status(400).json({
        success: false,
        valid: false,
        error: phoneErr,
        fieldErrors: { phone: phoneErr },
      });
      return;
    }

    const otpErr = validateMobileOtp(otpInput);
    if (otpErr) {
      res.status(400).json({
        success: false,
        valid: false,
        error: otpErr,
        fieldErrors: { mobileOtp: otpErr },
      });
      return;
    }

    const record = otpStore.get(cleanedPhone);
    if (!record) {
      res.status(400).json({
        success: false,
        valid: false,
        error: 'Please request a fresh Mobile OTP first.',
        fieldErrors: { mobileOtp: 'No active OTP found for this mobile number.' },
      });
      return;
    }

    if (Date.now() > record.expiresAt) {
      otpStore.delete(cleanedPhone);
      res.status(400).json({
        success: false,
        valid: false,
        error: 'Mobile OTP has expired. Please request a new code.',
        fieldErrors: { mobileOtp: 'OTP expired. Resend a new code.' },
      });
      return;
    }

    if (record.attempts >= 5) {
      res.status(429).json({
        success: false,
        valid: false,
        error: 'Too many invalid OTP attempts. Please request a new Mobile OTP.',
        fieldErrors: { mobileOtp: 'Maximum OTP attempts exceeded.' },
      });
      return;
    }

    const cleanedOtp = otpInput.trim();
    if (cleanedOtp !== record.code) {
      record.attempts += 1;
      res.status(400).json({
        success: false,
        valid: false,
        error: `Invalid Mobile OTP. Enter ${STATIC_DEMO_OTP} sent to your mobile number.`,
        fieldErrors: {
          mobileOtp: `Invalid Mobile OTP. Enter ${STATIC_DEMO_OTP}.`,
        },
      });
      return;
    }

    record.verified = true;
    const mobileVerificationToken = signToken(
      {
        sub: cleanedPhone,
        role: 'seeker',
        purpose: 'mobile_otp',
        phone: cleanedPhone,
      },
      15 * 60
    );

    res.json({
      success: true,
      valid: true,
      message: `Mobile OTP ${STATIC_DEMO_OTP} verified successfully.`,
      mobileVerificationToken,
    });
  });

  app.post('/api/auth/register', authRateLimiter, (req, res) => {
    const validation = validateRegisterPayload(req.body);
    if (!validation.valid) {
      res.status(400).json({
        success: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      });
      return;
    }

    const normalizedEmail =
      typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(String(req.body.phone)), 10);

    // Server-side Mobile OTP verification enforcement
    const otpRecord = otpStore.get(cleanedPhone);
    const verificationToken =
      typeof req.body.mobileVerificationToken === 'string' ? req.body.mobileVerificationToken : '';
    const tokenPayload = verifyToken(verificationToken);

    const isServerOtpVerified =
      Boolean(otpRecord && otpRecord.verified && Date.now() <= otpRecord.expiresAt) &&
      Boolean(
        tokenPayload &&
          tokenPayload.purpose === 'mobile_otp' &&
          tokenPayload.phone === cleanedPhone
      );

    if (!isServerOtpVerified) {
      res.status(403).json({
        success: false,
        error: 'Server verification failed: Mobile OTP must be verified before registration.',
        fieldErrors: {
          mobileOtp: 'Mobile verification with OTP is required before creating an account.',
        },
      });
      return;
    }

    if (cleanedPhone === '9999900000') {
      res.status(403).json({
        success: false,
        blocked: true,
        error: 'This mobile number is restricted under the No-Broker Policy.',
        fieldErrors: {
          phone: 'Number restricted under No-Broker Policy.',
        },
      });
      return;
    }

    if (usersByPhone.has(cleanedPhone)) {
      res.status(409).json({
        success: false,
        error: 'An account with this mobile number already exists. Please sign in instead.',
        fieldErrors: {
          phone: 'This mobile number is already registered.',
        },
      });
      return;
    }

    if (normalizedEmail && usersByEmail.has(normalizedEmail)) {
      res.status(409).json({
        success: false,
        error: 'An account with this email already exists. Please sign in instead.',
        fieldErrors: {
          email: 'This email address is already registered.',
        },
      });
      return;
    }

    const role: 'seeker' | 'owner' = req.body.role === 'owner' ? 'owner' : 'seeker';
    const idPrefix = role === 'owner' ? 'OWN' : 'USR';
    const newId = `${idPrefix}-${Math.floor(500 + Math.random() * 450)}`;

    const newRecord: ServerUserRecord = {
      id: newId,
      name: sanitizeText(req.body.name, 100),
      email: normalizedEmail,
      phone: `+91 ${cleanedPhone}`,
      role,
      locality: req.body.locality as AnandLocality,
      verificationLevel: 'L1',
      title:
        role === 'owner'
          ? 'Property Owner · Direct Landlord'
          : 'Property Seeker · Anand Resident',
      passwordHash: hashPassword(String(req.body.password)),
      status: 'Active',
    };

    usersByPhone.set(cleanedPhone, newRecord);
    if (newRecord.email) {
      usersByEmail.set(newRecord.email, newRecord);
    }
    usersById.set(newRecord.id, newRecord);
    otpStore.delete(cleanedPhone);

    const accessToken = signToken(
      {
        sub: newRecord.id,
        role: newRecord.role,
        purpose: 'session',
        phone: cleanedPhone,
        email: newRecord.email,
      },
      8 * 60 * 60
    );

    res.status(201).json({
      success: true,
      user: toPublicUser(newRecord),
      accessToken,
    });
  });

  app.post('/api/auth/login', authRateLimiter, (req, res) => {
    const validation = validateLoginPayload(req.body);
    if (!validation.valid) {
      res.status(400).json({
        success: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      });
      return;
    }

    const cleanedPhone = sanitizeDigitsOnly(normalizeIndianMobile10(String(req.body.phone)), 10);
    const password = String(req.body.password);
    const record = usersByPhone.get(cleanedPhone);

    if (!record || !verifyPassword(password, record.passwordHash)) {
      res.status(401).json({
        success: false,
        error: 'Invalid mobile number or password. Use one of the demo accounts listed on this page.',
      });
      return;
    }

    if (record.status === 'Blocked') {
      res.status(403).json({
        success: false,
        error: 'This account has been blocked under the No-Broker Policy.',
      });
      return;
    }

    const accessToken = signToken(
      {
        sub: record.id,
        role: record.role,
        purpose: 'session',
        phone: cleanedPhone,
        email: record.email,
      },
      8 * 60 * 60
    );

    res.json({
      success: true,
      user: toPublicUser(record),
      accessToken,
    });
  });

  app.post('/api/auth/demo-login', authRateLimiter, (req, res) => {
    const role = req.body?.role;
    if (role !== 'seeker' && role !== 'owner' && role !== 'admin' && role !== 'agent') {
      res.status(400).json({
        success: false,
        error: 'Invalid demo role requested.',
      });
      return;
    }

    const demoAcc = DEMO_ACCOUNTS.find((a) => a.role === role);
    const cleanedPhone = demoAcc
      ? sanitizeDigitsOnly(normalizeIndianMobile10(demoAcc.phone), 10)
      : '';
    const record = cleanedPhone ? usersByPhone.get(cleanedPhone) : undefined;
    if (!record) {
      res.status(404).json({
        success: false,
        error: 'Selected demo role was not found.',
      });
      return;
    }

    const accessToken = signToken(
      {
        sub: record.id,
        role: record.role,
        purpose: 'session',
        phone: cleanedPhone,
        email: record.email,
      },
      8 * 60 * 60
    );

    res.json({
      success: true,
      user: toPublicUser(record),
      accessToken,
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({
      success: true,
      user: req.authUser,
    });
  });

  app.post('/api/auth/logout', optionalAuth, (req: AuthenticatedRequest, res) => {
    if (req.authTokenJti) {
      revokedTokenJtis.add(req.authTokenJti);
    }
    res.json({ success: true });
  });

  // ============================================================
  // SERVER-SIDE VALIDATION ENDPOINTS FOR ALL MARKETPLACE FORMS
  // ============================================================

  app.post('/api/contact', (req, res) => {
    const v = validateContactPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  app.post('/api/reports', (req, res) => {
    const v = validateReportPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  app.post('/api/appeals', (req, res) => {
    const v = validateAppealPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  // Public & Authenticated Property Catalog Endpoints (redacts private owner details for guests)
  app.get('/api/properties', optionalAuth, (req: AuthenticatedRequest, res) => {
    const isAuthenticated = Boolean(req.authUser);
    let visible: Property[];
    if (!req.authUser) {
      visible = propertiesStore.filter((p) => p.approvalStatus === 'Approved');
    } else if (req.authUser.role === 'admin' || req.authUser.role === 'agent') {
      visible = propertiesStore;
    } else if (req.authUser.role === 'owner') {
      visible = propertiesStore.filter(
        (p) => p.approvalStatus === 'Approved' || p.ownerId === req.authUser!.id
      );
    } else {
      visible = propertiesStore.filter((p) => p.approvalStatus === 'Approved');
    }

    res.json({
      success: true,
      authenticated: isAuthenticated,
      properties: visible.map((p) => sanitizePropertyForPublic(p, isAuthenticated)),
    });
  });

  app.get('/api/properties/:id', optionalAuth, (req: AuthenticatedRequest, res) => {
    const isAuthenticated = Boolean(req.authUser);
    const prop = propertiesStore.find(
      (p) => p.id.toLowerCase() === String(req.params.id || '').toLowerCase()
    );
    if (!prop || (prop.approvalStatus !== 'Approved' && !req.authUser)) {
      res.status(404).json({
        success: false,
        error: 'Property listing not found.',
      });
      return;
    }
    res.json({
      success: true,
      authenticated: isAuthenticated,
      property: sanitizePropertyForPublic(prop, isAuthenticated),
    });
  });

  app.post('/api/enquiries', requireAuth, (req, res) => {
    const v = validateEnquiryPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  app.post('/api/enquiries/:id/messages', requireAuth, (req, res) => {
    const v = validateChatMessagePayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  app.post('/api/visits', requireAuth, (req, res) => {
    const v = validateVisitPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  app.put('/api/roommates/profile', requireAuth, requireRole(['seeker']), (req, res) => {
    const v = validateRoommateProfilePayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.json({ success: true });
  });

  app.post('/api/reviews', requireAuth, requireRole(['seeker']), (req, res) => {
    const v = validateReviewPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  app.post('/api/tickets', optionalAuth, (req, res) => {
    const v = validateTicketPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.status(201).json({ success: true });
  });

  app.post('/api/properties', requireAuth, requireRole(['owner', 'admin']), (req, res) => {
    const isDraft = req.body?.approvalStatus === 'Draft';
    const v = validatePropertyPayload(req.body, { isDraft });
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }

    const incoming = req.body as Partial<Property>;
    const propId =
      typeof incoming.id === 'string' && incoming.id.trim()
        ? sanitizeText(incoming.id, 40)
        : `PROP-${1010 + propertiesStore.length}`;

    const record: Property = {
      id: propId,
      title: sanitizeText(incoming.title, 160),
      intent: incoming.intent || 'rent',
      propertyType: incoming.propertyType || 'Apartment',
      locality: incoming.locality || 'Vallabh Vidyanagar',
      address: sanitizeText(incoming.address, 260),
      landmark: sanitizeText(incoming.landmark, 180),
      price: Number(incoming.price) || 0,
      deposit: Number(incoming.deposit) || 0,
      priceUnit: incoming.priceUnit || 'month',
      bedrooms: Number(incoming.bedrooms) || 0,
      bathrooms: Number(incoming.bathrooms) || 1,
      areaSqFt: Number(incoming.areaSqFt) || 100,
      furnishing: incoming.furnishing || 'Semi-Furnished',
      floorInfo: sanitizeText(incoming.floorInfo, 100) || 'Ground Floor',
      preferredTenants: sanitizeText(incoming.preferredTenants, 120) || 'Family / Students',
      availableFrom: sanitizeText(incoming.availableFrom, 80) || 'Immediate',
      amenities: Array.isArray(incoming.amenities) ? incoming.amenities : [],
      houseRules: Array.isArray(incoming.houseRules) ? incoming.houseRules : [],
      description: sanitizeText(incoming.description, 2500),
      images: Array.isArray(incoming.images) ? incoming.images : [],
      ownerId: sanitizeText(incoming.ownerId, 40) || 'OWN-201',
      ownerName: sanitizeText(incoming.ownerName, 100) || 'Direct Owner',
      ownerPhoneMasked: sanitizeText(incoming.ownerPhoneMasked, 30) || '+91 98250 ••000',
      verificationLevel: incoming.verificationLevel || 'L2',
      approvalStatus: incoming.approvalStatus || 'Pending',
      moderationNote: incoming.moderationNote ? sanitizeText(incoming.moderationNote, 600) : undefined,
      zeroBrokerage: true,
      studentFriendly: Boolean(incoming.studentFriendly),
      isBoosted: Boolean(incoming.isBoosted),
      viewsCount: Number(incoming.viewsCount) || 1,
      createdAt:
        typeof incoming.createdAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(incoming.createdAt)
          ? incoming.createdAt
          : new Date().toISOString().slice(0, 10),
      pgOptions: Array.isArray(incoming.pgOptions) ? incoming.pgOptions : undefined,
      genderPreference: incoming.genderPreference,
    };

    const existingIdx = propertiesStore.findIndex((p) => p.id === record.id);
    if (existingIdx >= 0) {
      propertiesStore[existingIdx] = record;
    } else {
      propertiesStore = [record, ...propertiesStore];
    }

    res.status(201).json({ success: true, property: record });
  });

  app.put('/api/properties/:id', requireAuth, requireRole(['owner', 'admin']), (req, res) => {
    const v = validatePropertyPayload(req.body, {
      isDraft: req.body?.approvalStatus === 'Draft',
    });
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }

    const idx = propertiesStore.findIndex((p) => p.id === req.params.id);
    const incoming = req.body as Partial<Property>;
    if (idx >= 0) {
      propertiesStore[idx] = {
        ...propertiesStore[idx],
        ...incoming,
        id: propertiesStore[idx].id,
        title: incoming.title !== undefined ? sanitizeText(incoming.title, 160) : propertiesStore[idx].title,
        description:
          incoming.description !== undefined
            ? sanitizeText(incoming.description, 2500)
            : propertiesStore[idx].description,
        address:
          incoming.address !== undefined ? sanitizeText(incoming.address, 260) : propertiesStore[idx].address,
        landmark:
          incoming.landmark !== undefined
            ? sanitizeText(incoming.landmark, 180)
            : propertiesStore[idx].landmark,
      };
    } else if (incoming.title) {
      propertiesStore = [
        {
          ...(incoming as Property),
          id: req.params.id,
          zeroBrokerage: true,
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...propertiesStore,
      ];
    }

    res.json({ success: true });
  });

  app.delete('/api/properties/:id', requireAuth, requireRole(['owner', 'admin']), (req, res) => {
    propertiesStore = propertiesStore.filter((p) => p.id !== req.params.id);
    res.json({ success: true });
  });

  app.patch(
    '/api/admin/properties/:id/moderate',
    requireAuth,
    requireRole(['admin']),
    (req, res) => {
      const v = validateModerationNotePayload(
        { note: req.body?.note || 'Moderated by Admin' },
        'Moderation Note'
      );
      if (!v.valid) {
        res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
        return;
      }

      const idx = propertiesStore.findIndex((p) => p.id === req.params.id);
      if (idx >= 0) {
        propertiesStore[idx] = {
          ...propertiesStore[idx],
          approvalStatus: req.body?.status || propertiesStore[idx].approvalStatus,
          moderationNote: sanitizeText(req.body?.note, 600) || propertiesStore[idx].moderationNote,
          verificationLevel: req.body?.verificationLevel || propertiesStore[idx].verificationLevel,
        };
      } else if (req.body?.property && typeof req.body.property === 'object') {
        const snapshot = req.body.property as Property;
        propertiesStore = [
          {
            ...snapshot,
            id: req.params.id,
            approvalStatus: req.body?.status || snapshot.approvalStatus,
            moderationNote: sanitizeText(req.body?.note, 600) || snapshot.moderationNote,
            verificationLevel: req.body?.verificationLevel || snapshot.verificationLevel,
            zeroBrokerage: true,
          },
          ...propertiesStore,
        ];
      }

      res.json({ success: true });
    }
  );

  app.patch(
    '/api/admin/users/:id/status',
    requireAuth,
    requireRole(['admin']),
    (req, res) => {
      const targetUser = usersById.get(req.params.id);
      if (targetUser && (req.body?.status === 'Active' || req.body?.status === 'Blocked' || req.body?.status === 'Flagged')) {
        targetUser.status = req.body.status;
      }
      const v = validateModerationNotePayload(
        { note: req.body?.riskNote || 'Updated by Admin' },
        'Status Reason Note'
      );
      if (!v.valid) {
        res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
        return;
      }
      res.json({ success: true });
    }
  );

  app.patch(
    '/api/admin/tickets/:id/resolve',
    requireAuth,
    requireRole(['admin']),
    (req, res) => {
      const v = validateModerationNotePayload(
        { note: req.body?.adminReply },
        'Resolution note'
      );
      if (!v.valid) {
        res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
        return;
      }
      res.json({ success: true });
    }
  );

  app.put('/api/admin/settings/seo', requireAuth, requireRole(['admin']), (req, res) => {
    const v = validateSeoSettingsPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }
    res.json({ success: true });
  });

  app.post('/api/agent/visits/:id/result', requireAuth, requireRole(['agent']), (req, res) => {
    const v = validateFieldResultPayload(req.body);
    if (!v.valid) {
      res.status(400).json({ success: false, error: v.error, fieldErrors: v.fieldErrors });
      return;
    }

    const propId = typeof req.body?.propertyId === 'string' ? req.body.propertyId : '';
    const idx = propId ? propertiesStore.findIndex((p) => p.id === propId) : -1;
    if (idx >= 0) {
      if (req.body.result === 'Passed') {
        propertiesStore[idx] = {
          ...propertiesStore[idx],
          verificationLevel: 'L4',
          approvalStatus: 'Approved',
          moderationNote: 'Passed physical field inspection by Anand Field Team.',
        };
      } else if (req.body.result === 'Failed') {
        propertiesStore[idx] = {
          ...propertiesStore[idx],
          approvalStatus: 'Rejected',
        };
      } else {
        propertiesStore[idx] = {
          ...propertiesStore[idx],
          approvalStatus: 'Needs Changes',
        };
      }
    }

    res.json({ success: true });
  });

  app.post('/api/demo/reset', requireAuth, (_req, res) => {
    propertiesStore = INITIAL_PROPERTIES.map((p) => ({
      ...p,
      images: [...p.images],
      amenities: [...p.amenities],
      houseRules: [...p.houseRules],
    }));
    dynamicSitemapRoutes.clear();
    res.json({ success: true });
  });

  // Dynamic sitemap route registration (for future custom pages/entities)
  app.get('/api/sitemap/routes', (_req, res) => {
    const entries = buildSitemapEntries({
      properties: propertiesStore,
      extraRoutes: Array.from(dynamicSitemapRoutes.values()),
    });
    res.json({ success: true, total: entries.length, entries });
  });

  app.post('/api/admin/sitemap/routes', requireAuth, requireRole(['admin']), (req, res) => {
    const rawPath = typeof req.body?.path === 'string' ? req.body.path.trim() : '';
    const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    if (!rawPath || !rawPath.startsWith('/') || !rawTitle) {
      res.status(400).json({
        success: false,
        error: 'A valid root-relative path (starting with /) and title are required.',
      });
      return;
    }
    const route: DynamicSitemapRoute = {
      path: rawPath,
      title: sanitizeText(rawTitle, 160),
      lastmod: new Date().toISOString().slice(0, 10),
      changefreq: 'weekly',
      priority: typeof req.body?.priority === 'string' ? req.body.priority : '0.7',
      imagePath: typeof req.body?.imagePath === 'string' ? req.body.imagePath.trim() : undefined,
    };
    dynamicSitemapRoutes.set(route.path, route);
    res.status(201).json({ success: true, route });
  });

  // Lightweight health check endpoints for Cloud Run / load balancers
  app.get(['/healthz', '/api/health'], (_req, res) => {
    res.status(200).json({ ok: true, status: 'healthy' });
  });

  // Unknown API endpoints always return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({
      success: false,
      error: 'API endpoint not found.',
    });
  });

  // Dynamic XML Sitemap & robots.txt (auto-reflects new pages & approved properties)
  app.get('/sitemap.xml', (req, res) => {
    const entries = buildSitemapEntries({
      origin: resolveRequestOrigin(req),
      properties: propertiesStore,
      extraRoutes: Array.from(dynamicSitemapRoutes.values()),
    });
    const xml = renderSitemapXml(entries);
    res
      .status(200)
      .set({
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'no-cache, must-revalidate',
      })
      .send(xml);
  });

  app.get('/robots.txt', (req, res) => {
    res
      .status(200)
      .set({
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache, must-revalidate',
      })
      .send(renderRobotsTxt(resolveRequestOrigin(req)));
  });

  // Frontend middleware / static serving with server-side initial HTML SEO injection
  const distDir = path.resolve(__dirname, 'dist');
  const hasDistBuild = fs.existsSync(path.join(distDir, 'index.html'));
  const isDevProcess =
    process.env.npm_lifecycle_event === 'dev' ||
    process.execArgv.some((arg) => arg.includes('tsx'));
  const isProd =
    process.env.NODE_ENV === 'production' || (hasDistBuild && !isDevProcess);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(async (req, res, next) => {
      const accept = req.headers.accept || '';
      const wantsHtml =
        !accept || accept.includes('text/html') || accept.includes('*/*');
      const isHtmlNav =
        req.method === 'GET' &&
        wantsHtml &&
        !req.path.startsWith('/api') &&
        !req.path.startsWith('/@') &&
        !req.path.startsWith('/src/') &&
        !req.path.startsWith('/assets/') &&
        !req.path.startsWith('/node_modules/') &&
        !path.extname(req.path);

      if (!isHtmlNav) {
        next();
        return;
      }

      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        const queryPart = req.originalUrl.includes('?')
          ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
          : '';
        const seo = resolveSeoForRoute({
          pathname: req.path,
          search: queryPart,
          origin: resolveRequestOrigin(req),
          properties: propertiesStore,
        });
        const html = injectSeoIntoHtml(template, seo);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        const template = fs.readFileSync(indexHtml, 'utf-8');
        try {
          const queryPart = req.originalUrl.includes('?')
            ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
            : '';
          const seo = resolveSeoForRoute({
            pathname: req.path,
            search: queryPart,
            origin: resolveRequestOrigin(req),
            properties: propertiesStore,
          });
          const html = injectSeoIntoHtml(template, seo);
          res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
        } catch {
          res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
        }
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ZERO BROKER PROPERTY server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
