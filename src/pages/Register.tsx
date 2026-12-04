import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../context/LanguageContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { apiRequest } from '../services/apiClient';
import { ANAND_LOCALITIES, STATIC_DEMO_OTP } from '../mock';
import { getDashboardRouteForRole } from '../routes/routeConfig';
import {
  sanitizeDigitsOnly,
  validateMobileNumber,
  validateMobileOtp,
  validateOptionalEmail,
  validatePassword,
  validateRequired,
} from '../utils/validators';
import { AnandLocality } from '../types/marketplace';
import { BrandLogo } from '../components/common/UIPrimitives';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { PasswordStrengthMeter } from '../components/common/PasswordStrengthMeter';

interface RegisterErrors {
  name?: string;
  email?: string;
  phone?: string;
  password?: string;
  mobileOtp?: string;
  ageConfirmed?: string;
  consentAccepted?: string;
  appeal?: string;
}

export const Register: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'owner' ? 'owner' : 'seeker';
  const nextTarget = searchParams.get('next');

  const { register, sendMobileOtp, verifyMobileOtp } = useAuth();
  const { t } = useLanguage();
  const { submitReportOrAppeal, pushToast } = useMarketplace();
  const navigate = useNavigate();

  const [role, setRole] = useState<'seeker' | 'owner'>(initialRole);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState<AnandLocality>('Vallabh Vidyanagar');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(true);
  const [consentAccepted, setConsentAccepted] = useState(true);

  const [otpSentToPhone, setOtpSentToPhone] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [mobileVerified, setMobileVerified] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState<{ valid: boolean; message: string } | null>(null);

  const [fieldErrors, setFieldErrors] = useState<RegisterErrors>({});
  const [error, setError] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [blockedMode, setBlockedMode] = useState(false);
  const [appealText, setAppealText] = useState('');
  const [appealSent, setAppealSent] = useState(false);

  const handleSendMobileOtp = async () => {
    const cleanedPhone = sanitizeDigitsOnly(phone, 10);
    const phoneErr = validateMobileNumber(cleanedPhone);
    if (phoneErr) {
      setFieldErrors((prev) => ({ ...prev, phone: phoneErr }));
      setOtpFeedback({
        valid: false,
        message: 'Enter a valid 10-digit mobile number first to receive OTP.',
      });
      return;
    }

    setOtpLoading(true);
    try {
      const res = await sendMobileOtp(cleanedPhone);
      if (!res.success) {
        if (res.fieldErrors) {
          setFieldErrors((prev) => ({ ...prev, ...res.fieldErrors }));
        }
        setOtpFeedback({ valid: false, message: res.message });
        return;
      }
      setOtpSentToPhone(cleanedPhone);
      setMobileVerified(false);
      setOtpInput('');
      setFieldErrors((prev) => ({ ...prev, phone: undefined, mobileOtp: undefined }));
      setOtpFeedback({
        valid: false,
        message: res.message,
      });
      pushToast(
        'Mobile Verification OTP Sent',
        `Demo code for +91 ${cleanedPhone}: ${STATIC_DEMO_OTP}`,
        'info'
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyMobileOtp = async (overrideOtp?: string) => {
    const cleanedPhone = sanitizeDigitsOnly(phone, 10);
    const phoneErr = validateMobileNumber(cleanedPhone);
    if (phoneErr) {
      setFieldErrors((prev) => ({ ...prev, phone: phoneErr }));
      return;
    }
    const candidateOtp = overrideOtp ?? otpInput;
    const otpFormatErr = validateMobileOtp(candidateOtp);
    if (otpFormatErr) {
      setFieldErrors((prev) => ({ ...prev, mobileOtp: otpFormatErr }));
      setOtpFeedback({ valid: false, message: otpFormatErr });
      setMobileVerified(false);
      return;
    }

    setOtpLoading(true);
    try {
      const result = await verifyMobileOtp(cleanedPhone, candidateOtp);
      setOtpFeedback({ valid: result.valid, message: result.message });
      setMobileVerified(result.valid);
      if (result.valid) {
        setFieldErrors((prev) => ({ ...prev, mobileOtp: undefined }));
        pushToast('Mobile number verified', `+91 ${cleanedPhone} is verified by server.`);
      } else {
        setFieldErrors((prev) => ({
          ...prev,
          ...(result.fieldErrors || {}),
          mobileOtp: result.message,
        }));
      }
    } finally {
      setOtpLoading(false);
    }
  };

  const validateAllFields = (): RegisterErrors => {
    const nextErrors: RegisterErrors = {};

    const nameErr = validateRequired(name, 'Full Name', 2);
    if (nameErr) nextErrors.name = nameErr;

    const cleanedPhone = sanitizeDigitsOnly(phone, 10);
    const phoneErr = validateMobileNumber(cleanedPhone);
    if (phoneErr) nextErrors.phone = phoneErr;

    const emailErr = validateOptionalEmail(email);
    if (emailErr) nextErrors.email = emailErr;

    const passErr = validatePassword(password);
    if (passErr) nextErrors.password = passErr;

    if (!mobileVerified || otpSentToPhone !== cleanedPhone) {
      nextErrors.mobileOtp =
        'Mobile number verification with OTP is required before creating an account.';
    }

    if (!ageConfirmed) {
      nextErrors.ageConfirmed = 'You must confirm that you are 18 years or older.';
    }

    if (!consentAccepted) {
      nextErrors.consentAccepted = 'You must accept the Zero-Brokerage Policy and Terms.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBlockedMode(false);

    const nextErrors = validateAllFields();
    setFieldErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setError('Please complete all mandatory fields and verify your mobile number with OTP.');
      return;
    }

    const cleanedPhone = sanitizeDigitsOnly(phone, 10);
    if (cleanedPhone === '9999900000') {
      setBlockedMode(true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await register({
        name: name.trim(),
        email: email.trim() ? email.trim().toLowerCase() : undefined,
        phone: cleanedPhone,
        password,
        role,
        locality,
        otpVerified: mobileVerified,
        ageConfirmed,
        consentAccepted,
      });

      if (!res.success || !res.user) {
        if (res.blocked) {
          setBlockedMode(true);
          return;
        }
        if (res.fieldErrors) {
          setFieldErrors((prev) => ({ ...prev, ...res.fieldErrors }));
        }
        setError(res.error || 'Could not complete registration.');
        return;
      }

      const managementRoute = getDashboardRouteForRole(res.user.role);
      pushToast(
        t.auth.signUpSuccessTitle,
        t.auth.signUpSuccessSubtitle.replace('{name}', res.user.name),
        'success',
        {
          durationMs: 6500,
          action: {
            label: t.nav.management,
            to: managementRoute,
          },
        }
      );
      if (nextTarget && nextTarget.startsWith('/')) {
        navigate(nextTarget, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAppealSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const appealErr = validateRequired(appealText, 'Appeal explanation', 15);
    if (appealErr) {
      setFieldErrors((prev) => ({ ...prev, appeal: appealErr }));
      return;
    }
    const cleanedPhone = sanitizeDigitsOnly(phone, 10);
    const res = await apiRequest('/api/appeals', {
      method: 'POST',
      body: { phone: cleanedPhone, details: appealText.trim() },
    });
    if (!res.ok) {
      setFieldErrors((prev) => ({ ...prev, appeal: res.error || 'Appeal validation failed.' }));
      return;
    }

    setFieldErrors((prev) => ({ ...prev, appeal: undefined }));
    submitReportOrAppeal({
      type: 'Blocked Number Appeal',
      targetId: `+91 ${cleanedPhone}`,
      targetTitle: `Blocked Number Appeal — +91 ${cleanedPhone}`,
      submittedBy: name || 'Applicant',
      reason: 'Wrongful Broker Flag Appeal',
      details: appealText.trim(),
    });
    setAppealSent(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
      <Breadcrumbs
        items={[
          { label: t.breadcrumbs.home, to: '/' },
          { label: t.nav.login, to: '/login' },
          { label: t.auth.signUpLink },
        ]}
      />
      <Card padding="lg">
        <div className="pb-4 sm:pb-5 mb-5 sm:mb-6 border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <BrandLogo variant="prominent" />
          <Link
            to={
              nextTarget
                ? `/login?next=${encodeURIComponent(nextTarget)}${role === 'owner' ? '&intent=owner' : ''}`
                : role === 'owner'
                ? '/login?intent=owner&next=/owner/add'
                : '/login'
            }
            className="text-xs font-semibold text-[#F26522] hover:underline"
          >
            {t.auth.alreadyAccountPrompt}
          </Link>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-2.5 sm:gap-3">
          <div>
            <span className="text-xs font-semibold text-[#F26522]">
              Zero Brokerage · Direct Owner &amp; Seeker Onboarding
            </span>
            <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#111111]">
              {t.auth.createAccountTitle}
            </h1>
            <p className="mt-1 text-sm text-[#6B7280]">{t.auth.createAccountSubtitle}</p>
          </div>
          <p className="text-xs text-[#6B7280]">
            <span className="text-red-600 font-bold">*</span> Mandatory fields (Email is optional)
          </p>
        </div>

        <div className="mt-6">
          <span className="block text-xs font-medium text-[#6B7280] mb-2">
            Account Type
            <span className="text-red-600 font-bold ml-0.5" aria-hidden="true">
              *
            </span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                { id: 'seeker', label: 'I want to Find a Home / PG', sub: 'Property Seeker' },
                { id: 'owner', label: 'I want to List / Sell Property', sub: 'Property Owner' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRole(item.id)}
                className={`p-4 rounded-xl border text-left transition-colors ${
                  role === item.id
                    ? 'border-[#F26522] bg-[#FFF3EC]'
                    : 'border-[#E5E7EB] bg-white hover:border-[#F26522]/60'
                }`}
              >
                <div className="text-xs font-semibold text-[#F26522]">{item.sub}</div>
                <div className="mt-0.5 font-display text-sm font-bold text-[#111111]">
                  {item.label}
                </div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-5 p-3.5 rounded-lg bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm text-red-800"
          >
            <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {blockedMode ? (
          <div className="mt-6 p-5 rounded-xl bg-red-50 border border-red-200 space-y-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-lg font-bold text-red-900">
                  Number Restricted Under No-Broker Policy
                </h2>
                <p className="mt-1 text-sm text-red-800">
                  The number +91 {phone} is flagged on the ZERO BROKER PROPERTY blocklist due to suspected commercial brokerage activity.
                </p>
              </div>
            </div>
            {appealSent ? (
              <div className="p-4 rounded-lg bg-white border border-red-200 text-sm text-[#111111]">
                <div className="flex items-center gap-2 font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" />
                  Appeal Submitted to Admin Queue
                </div>
                <p className="mt-1 text-xs text-[#6B7280]">
                  Administrators can review this appeal in Admin Console → Reports &amp; Appeals.
                </p>
              </div>
            ) : (
              <form onSubmit={handleAppealSubmit} noValidate className="space-y-3">
                <div>
                  <textarea
                    rows={3}
                    value={appealText}
                    onChange={(e) => {
                      setAppealText(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, appeal: undefined }));
                    }}
                    placeholder="Explain why this number belongs to an individual owner or genuine seeker (min 15 characters)..."
                    className="w-full p-3 rounded-lg border border-red-200 bg-white text-sm"
                  />
                  {fieldErrors.appeal && (
                    <p className="mt-1 text-xs font-medium text-red-700">{fieldErrors.appeal}</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" variant="danger" size="small">
                    Submit Unblock Appeal
                  </Button>
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => {
                      setBlockedMode(false);
                      setPhone('9825011223');
                      setMobileVerified(false);
                      setOtpSentToPhone(null);
                      setOtpInput('');
                      setOtpFeedback(null);
                      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                  >
                    Use Another Number
                  </Button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                requiredMark
                required
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  setFieldErrors((prev) => ({
                    ...prev,
                    name: validateRequired(val, 'Full Name', 2) || undefined,
                  }));
                }}
                error={fieldErrors.name}
                placeholder="e.g., Kavita Shah"
                icon={<User className="w-4 h-4" />}
              />

              <Input
                label="10-Digit Mobile Number (Numbers Only)"
                requiredMark
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                prefixText="+91"
                value={phone}
                onChange={(e) => {
                  const digitsOnly = sanitizeDigitsOnly(e.target.value, 10);
                  setPhone(digitsOnly);
                  if (mobileVerified || otpSentToPhone) {
                    setMobileVerified(false);
                    setOtpSentToPhone(null);
                    setOtpInput('');
                    setOtpFeedback(null);
                  }
                  setFieldErrors((prev) => ({
                    ...prev,
                    phone: validateMobileNumber(digitsOnly) || undefined,
                  }));
                }}
                error={fieldErrors.phone}
                helperText="Used as your primary login ID. Try 9999900000 to test broker block."
                placeholder="9825011223"
              />

              <Select
                label="Primary Anand Locality"
                requiredMark
                required
                value={locality}
                onChange={(e) => setLocality(e.target.value as AnandLocality)}
                options={ANAND_LOCALITIES.map((loc) => ({ value: loc, label: loc }))}
              />

              <Input
                label="Email Address (Optional)"
                type="email"
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateOptionalEmail(val) || undefined,
                  }));
                }}
                error={fieldErrors.email}
                placeholder="name@example.com (optional)"
                icon={<Mail className="w-4 h-4" />}
              />
            </div>

            {/* Mandatory Mobile OTP Verification */}
            <div
              className={`p-4 rounded-xl border space-y-3 ${
                mobileVerified
                  ? 'bg-emerald-50/70 border-emerald-200'
                  : 'bg-[#F7F7F5] border-[#E5E7EB]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#111111]">
                  <ShieldCheck
                    className={`w-4 h-4 ${
                      mobileVerified ? 'text-emerald-600' : 'text-[#F26522]'
                    }`}
                  />
                  <span>
                    Mandatory Mobile Verification with OTP
                    <span className="text-red-600 font-bold ml-0.5" aria-hidden="true">
                      *
                    </span>
                  </span>
                </div>
                {mobileVerified ? (
                  <Badge variant="success" size="sm">
                    Mobile Verified ✓
                  </Badge>
                ) : (
                  <Badge variant="orange" size="sm">
                    Demo Mobile OTP: {STATIC_DEMO_OTP}
                  </Badge>
                )}
              </div>

              <p className="text-xs text-[#6B7280]">
                Verify your 10-digit mobile number with a 6-digit OTP to prevent fake accounts and bot signups.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-start gap-2">
                <Button
                  variant={otpSentToPhone ? 'outline' : 'primary'}
                  size="medium"
                  disabled={otpLoading}
                  onClick={handleSendMobileOtp}
                  icon={<Send className="w-3.5 h-3.5" />}
                >
                  {otpLoading ? 'Sending...' : otpSentToPhone ? 'Resend Mobile OTP' : 'Send Mobile OTP'}
                </Button>

                {otpSentToPhone && !mobileVerified && (
                  <>
                    <div className="w-full sm:flex-1 sm:min-w-[160px] min-w-0">
                      <Input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => {
                          const digits = sanitizeDigitsOnly(e.target.value, 6);
                          setOtpInput(digits);
                          setOtpFeedback(null);
                          setFieldErrors((prev) => ({ ...prev, mobileOtp: undefined }));
                        }}
                        error={fieldErrors.mobileOtp}
                        placeholder="6-digit OTP (123456)"
                        icon={<KeyRound className="w-4 h-4" />}
                        className="font-mono tracking-widest"
                      />
                    </div>
                    <div className="grid grid-cols-2 sm:flex gap-2">
                      <Button
                        variant="secondary"
                        size="medium"
                        disabled={otpLoading}
                        onClick={() => handleVerifyMobileOtp()}
                      >
                        Verify OTP
                      </Button>
                      <Button
                        variant="outline"
                        size="medium"
                        disabled={otpLoading}
                        onClick={() => {
                          setOtpInput(STATIC_DEMO_OTP);
                          void handleVerifyMobileOtp(STATIC_DEMO_OTP);
                        }}
                      >
                        Fill {STATIC_DEMO_OTP}
                      </Button>
                    </div>
                  </>
                )}
              </div>

              {fieldErrors.mobileOtp && !otpSentToPhone && (
                <p className="text-xs font-medium text-red-700">{fieldErrors.mobileOtp}</p>
              )}
              {otpFeedback && (
                <p
                  className={`text-xs font-medium ${
                    otpFeedback.valid ? 'text-emerald-700' : 'text-[#C2410C]'
                  }`}
                >
                  {otpFeedback.message}
                </p>
              )}
            </div>

            {/* Password + Strength Meter */}
            <div className="space-y-2.5">
              <Input
                label="Password"
                requiredMark
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => {
                  const val = e.target.value;
                  setPassword(val);
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validatePassword(val) || undefined,
                  }));
                }}
                error={fieldErrors.password}
                placeholder="Min 6 chars, 1 capital letter, 1 special char (e.g. Anand@2026)"
                icon={<Lock className="w-4 h-4" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="text-[#6B7280] hover:text-[#111111] p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                }
              />

              <PasswordStrengthMeter password={password} />
            </div>

            <div className="space-y-2.5 pt-1">
              <div>
                <label className="flex items-start gap-2.5 text-sm text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(e) => {
                      setAgeConfirmed(e.target.checked);
                      setFieldErrors((prev) => ({ ...prev, ageConfirmed: undefined }));
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#F26522]"
                  />
                  <span>
                    I confirm that I am 18 years of age or older.
                    <span className="text-red-600 font-bold ml-1" aria-hidden="true">
                      *
                    </span>
                  </span>
                </label>
                {fieldErrors.ageConfirmed && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.ageConfirmed}
                  </p>
                )}
              </div>

              <div>
                <label className="flex items-start gap-2.5 text-sm text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentAccepted}
                    onChange={(e) => {
                      setConsentAccepted(e.target.checked);
                      setFieldErrors((prev) => ({ ...prev, consentAccepted: undefined }));
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#F26522]"
                  />
                  <span>
                    I declare that I am not a commission broker and accept ZERO BROKER PROPERTY&apos;s Privacy Policy &amp; Terms.
                    <span className="text-red-600 font-bold ml-1" aria-hidden="true">
                      *
                    </span>
                  </span>
                </label>
                {fieldErrors.consentAccepted && (
                  <p className="mt-1 text-xs font-medium text-red-700">
                    {fieldErrors.consentAccepted}
                  </p>
                )}
              </div>
            </div>

            <Button type="submit" variant="primary" size="large" fullWidth disabled={submitting}>
              {submitting
                ? 'Verifying & Creating Account...'
                : role === 'owner'
                ? 'Create Verified Owner Account & List Property'
                : 'Create Verified Seeker Account'}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
};
