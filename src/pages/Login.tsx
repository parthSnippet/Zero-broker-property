import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../context/LanguageContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { authService } from '../services/authService';
import {
  getDashboardRouteForRole,
  ROLE_LABELS,
  ROLE_ROUTE_PERMISSIONS,
} from '../routes/routeConfig';
import {
  normalizeIndianMobile10,
  sanitizeDigitsOnly,
  validateMobileNumber,
  validatePassword,
} from '../utils/validators';
import { UserRole } from '../types/marketplace';
import { BrandLogo } from '../components/common/UIPrimitives';
import { Breadcrumbs } from '../components/common/Breadcrumbs';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Input } from '../components/common/Input';
import { PasswordStrengthMeter } from '../components/common/PasswordStrengthMeter';

function resolveRedirectTarget(role: UserRole, candidate?: string | null): string {
  if (!candidate || !candidate.startsWith('/')) {
    return getDashboardRouteForRole(role);
  }
  const base = '/' + candidate.split('/').slice(1, 3).join('/').split('?')[0];
  const rootBase = '/' + candidate.split('/')[1]?.split('?')[0];
  const allowed =
    ROLE_ROUTE_PERMISSIONS[base] || ROLE_ROUTE_PERMISSIONS[rootBase] || null;
  if (allowed && !allowed.includes(role)) {
    return getDashboardRouteForRole(role);
  }
  return candidate;
}

export const Login: React.FC = () => {
  const { user, isAuthenticated, login, demoLogin, logout } = useAuth();
  const { t } = useLanguage();
  const { pushToast } = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const stateFrom = (location.state as { from?: string } | null)?.from;
  const queryNext = searchParams.get('next');
  const intentParam = searchParams.get('intent');
  const nextTarget = queryNext || stateFrom;

  const demoAccounts = authService.getDemoAccounts();

  const [phone, setPhone] = useState(
    intentParam === 'owner' ? '9825044418' : '9724022112'
  );
  const [password, setPassword] = useState('Demo@123');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ phone?: string; password?: string }>({});
  const [touched, setTouched] = useState<{ phone?: boolean; password?: boolean }>({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validateFields = (nextPhone = phone, nextPassword = password) => {
    const errors: { phone?: string; password?: string } = {};
    const cleanedPhone = sanitizeDigitsOnly(nextPhone, 10);
    const phoneErr = validateMobileNumber(cleanedPhone);
    const passErr = validatePassword(nextPassword);
    if (phoneErr) errors.phone = phoneErr;
    if (passErr) errors.password = passErr;
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setTouched({ phone: true, password: true });

    const errors = validateFields();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const cleanedPhone = sanitizeDigitsOnly(phone, 10);
      const result = await login({ phone: cleanedPhone, password });
      if (!result.success || !result.user) {
        if (result.fieldErrors) {
          setFieldErrors((prev) => ({ ...prev, ...result.fieldErrors }));
        }
        setError(result.error || 'Invalid credentials.');
        return;
      }

      pushToast(
        `Signed in as ${result.user.name}`,
        `Role: ${ROLE_LABELS[result.user.role]} · Server-verified session active`
      );
      navigate(resolveRedirectTarget(result.user.role, nextTarget), { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setError('');
    setSubmitting(true);
    try {
      const result = await demoLogin(role);
      if (!result.success || !result.user) {
        setError(result.error || 'Unable to sign in with demo role.');
        return;
      }
      pushToast(
        `Demo Login: ${result.user.name}`,
        `Redirected to ${ROLE_LABELS[result.user.role]} Dashboard`,
        'success'
      );
      navigate(resolveRedirectTarget(result.user.role, nextTarget), { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
      <Breadcrumbs items={[{ label: t.breadcrumbs.home, to: '/' }, { label: t.nav.login }]} />
      {isAuthenticated && user && (
        <Card background="tint" padding="sm" className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0" />
            <div className="text-sm min-w-0">
              Signed in as <strong className="text-[#111111]">{user.name}</strong>{' '}
              <Badge variant="orange" size="sm" className="ml-1">
                {ROLE_LABELS[user.role]}
              </Badge>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            <Button
              variant="primary"
              size="small"
              onClick={() => navigate(getDashboardRouteForRole(user.role))}
              className="flex-1 sm:flex-initial"
            >
              Open {ROLE_LABELS[user.role]} Dashboard
            </Button>
            <Button
              variant="outline"
              size="small"
              icon={<LogOut className="w-3.5 h-3.5" />}
              onClick={() => {
                logout();
                pushToast('Logged out successfully', 'Select or enter another role to sign in.', 'info');
              }}
            >
              Logout
            </Button>
          </div>
        </Card>
      )}

      {intentParam === 'owner' && (
        <Card background="white" padding="sm" className="mb-6 border-l-4 border-l-[#F26522]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <div>
              <strong className="text-[#111111]">Owner Sign-In Required to List Property:</strong>{' '}
              <span className="text-[#6B7280]">
                Sign in with the Owner demo account below or register a new owner account to open the 8-Step Listing Wizard.
              </span>
            </div>
            <Link
              to="/register?role=owner"
              className="text-xs font-semibold text-[#F26522] hover:underline whitespace-nowrap"
            >
              Register as New Owner →
            </Link>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-start">
        <Card padding="lg" className="lg:col-span-6">
          <div className="pb-5 mb-5 border-b border-[#E5E7EB]">
            <BrandLogo variant="prominent" />
          </div>

          <div>
            <span className="text-xs font-semibold text-[#F26522]">
              Role-Based Authentication · Anand, Gujarat
            </span>
            <h1 className="mt-1 font-display text-2xl font-bold text-[#111111]">
              {t.auth.signInTitle}
            </h1>
            <p className="mt-1 text-sm text-[#6B7280]">{t.auth.signInSubtitle}</p>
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

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <Input
              label={t.auth.mobileLabel}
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
                if (touched.phone) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    phone: validateMobileNumber(digitsOnly) || undefined,
                  }));
                }
              }}
              onBlur={() => {
                setTouched((prev) => ({ ...prev, phone: true }));
                setFieldErrors((prev) => ({
                  ...prev,
                  phone: validateMobileNumber(sanitizeDigitsOnly(phone, 10)) || undefined,
                }));
              }}
              error={fieldErrors.phone}
              placeholder="9724022112"
            />

            <div className="space-y-2.5">
              <Input
                label={t.auth.passwordLabel}
                requiredMark
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => {
                  const val = e.target.value;
                  setPassword(val);
                  if (touched.password) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      password: validatePassword(val) || undefined,
                    }));
                  }
                }}
                onBlur={() => {
                  setTouched((prev) => ({ ...prev, password: true }));
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validatePassword(password) || undefined,
                  }));
                }}
                error={fieldErrors.password}
                placeholder="Enter password (min 6 chars, 1 capital, 1 special)"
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

            <Button
              type="submit"
              variant="primary"
              size="large"
              fullWidth
              disabled={submitting}
              icon={<ArrowRight className="w-4 h-4" />}
              iconPosition="right"
            >
              {submitting ? t.auth.verifying : t.auth.signInButton}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-[#E5E7EB] text-center text-sm text-[#6B7280]">
            {t.auth.noAccountPrompt}{' '}
            <Link
              to={(() => {
                const params = new URLSearchParams();
                if (intentParam === 'owner') params.set('role', 'owner');
                if (nextTarget) params.set('next', nextTarget);
                const qs = params.toString();
                return `/register${qs ? `?${qs}` : ''}`;
              })()}
              className="font-semibold text-[#F26522] hover:underline"
            >
              {t.auth.signUpLink}
            </Link>
          </div>
        </Card>

        <Card padding="lg" className="lg:col-span-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#F26522]">
            <UserCheck className="w-4 h-4" />
            <span>Demo Accounts &amp; One-Click Access</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-[#111111]">
            Explore Every Role Instantly
          </h2>
          <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
            Use the visible mobile credentials below in the login form, or click any role card for instant one-click login into that role&apos;s protected dashboard.
          </p>

          <div className="mt-5 space-y-3">
            {demoAccounts.map((acc) => {
              const isCurrent = user?.role === acc.role;
              const mobile10 = sanitizeDigitsOnly(normalizeIndianMobile10(acc.phone), 10);
              return (
                <div
                  key={acc.role}
                  className={`p-3.5 sm:p-4 rounded-xl border transition-colors ${
                    isCurrent
                      ? 'border-[#F26522] bg-[#FFF3EC]/60'
                      : 'border-[#E5E7EB] bg-white hover:border-[#F26522]/70'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="orange" size="sm">
                          {ROLE_LABELS[acc.role]}
                        </Badge>
                        <span className="font-display text-sm font-bold text-[#111111]">
                          {acc.name}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#6B7280]">{acc.description}</p>
                    </div>
                  </div>

                  <div className="mt-3 p-2.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-[#6B7280]">Mobile:</span>{' '}
                      <strong className="text-[#111111]">{mobile10}</strong>
                    </div>
                    <div>
                      <span className="text-[#6B7280]">Pass:</span>{' '}
                      <strong className="text-[#111111]">{acc.password}</strong>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-stretch sm:justify-end gap-2">
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => {
                        setPhone(mobile10);
                        setPassword(acc.password);
                        setFieldErrors({});
                        setError('');
                      }}
                      className="flex-1 sm:flex-initial"
                    >
                      Fill Credentials
                    </Button>
                    <Button
                      variant="primary"
                      size="small"
                      disabled={submitting}
                      onClick={() => handleDemoLogin(acc.role)}
                      icon={<ArrowRight className="w-3.5 h-3.5" />}
                      iconPosition="right"
                      className="flex-1 sm:flex-initial"
                    >
                      Login as {ROLE_LABELS[acc.role]}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex items-start gap-2.5 text-xs text-[#6B7280]">
            <ShieldCheck className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
            <span>
              Sessions are verified server-side and kept strictly in memory (never stored in browser storage). Log out anytime from the header or dashboard sidebar to test another role.
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
};
