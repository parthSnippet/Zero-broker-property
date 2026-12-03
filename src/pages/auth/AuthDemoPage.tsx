import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { UserRole } from '../../types/marketplace';
import { BrandLogo } from '../../components/common/UIPrimitives';

type AuthStep =
  | 'phone'
  | 'otp'
  | 'blocked'
  | 'appeal'
  | 'age'
  | 'consent'
  | 'intent'
  | 'profile'
  | 'complete';

export const AuthDemoPage: React.FC = () => {
  const {
    currentRole,
    setCurrentRole,
    updateAuthFlow,
    submitReportOrAppeal,
    pushToast,
  } = useMarketplace();
  const navigate = useNavigate();

  const [step, setStep] = useState<AuthStep>('phone');
  const [phone, setPhone] = useState('9724022112');
  const [otp, setOtp] = useState('');
  const [appealText, setAppealText] = useState('');
  const [appealSent, setAppealSent] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [consentChecked, setConsentChecked] = useState(false);
  const [selectedIntent, setSelectedIntent] = useState('Rent a Flat / Home');
  const [fullName, setFullName] = useState('Aarav Joshi');
  const [locality, setLocality] = useState('Vallabh Vidyanagar');

  const handlePhoneContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length < 10) {
      pushToast('Enter a valid 10-digit Indian mobile number', undefined, 'warning');
      return;
    }
    if (cleaned.endsWith('9999900000')) {
      setStep('blocked');
      return;
    }
    setStep('otp');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp !== '123456') {
      pushToast('Invalid Demo OTP', 'Use demo OTP 123456 to continue.', 'error');
      return;
    }
    setStep('age');
  };

  const handleAppealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReportOrAppeal({
      type: 'Blocked Number Appeal',
      targetId: `+91 ${phone}`,
      targetTitle: `Blocked Number Appeal — +91 ${phone}`,
      submittedBy: fullName || 'Applicant',
      reason: 'Wrongful Broker Flag Appeal',
      details: appealText || 'Requesting manual review of ownership documents.',
    });
    setAppealSent(true);
  };

  const handleFinishProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateAuthFlow({
      isAuthenticated: true,
      phone: `+91 ${phone}`,
      name: fullName,
      ageConfirmed: true,
      consentAccepted: true,
      selectedIntent,
    });
    setStep('complete');
    pushToast('Demo onboarding completed', `Welcome to ZERO BROKER PROPERTY, ${fullName}!`);
  };

  const roleCards: { role: UserRole; title: string; person: string; desc: string; route: string }[] = [
    {
      role: 'seeker',
      title: 'Property Seeker',
      person: 'Aarav Joshi · BVM Student',
      desc: 'Explore My Requests, Saved Listings, Visit Bookings & Roommate Matches.',
      route: '/seeker',
    },
    {
      role: 'owner',
      title: 'Property Owner',
      person: 'Rameshbhai Patel · Landlord',
      desc: 'Run the 8-Step Listing Wizard, Lead Inbox, Visit Slots & PG Bed Inventory.',
      route: '/owner',
    },
    {
      role: 'admin',
      title: 'Administrator',
      person: 'Priya Nair · Moderation Lead',
      desc: 'Approve/reject listings, verify docs & videos, manage blocklist & helpdesk.',
      route: '/admin',
    },
    {
      role: 'agent',
      title: 'Field Agent',
      person: 'Chirag Parmar · Anand Verifier',
      desc: 'Mobile-first Today’s Visits, simulated GPS check-in & L4 inspection submission.',
      route: '/agent',
    },
  ];

  const stepLabels: { id: AuthStep; label: string }[] = [
    { id: 'phone', label: '1. Mobile' },
    { id: 'otp', label: '2. OTP (123456)' },
    { id: 'age', label: '3. Age 18+' },
    { id: 'consent', label: '4. Consent' },
    { id: 'intent', label: '5. Intent' },
    { id: 'profile', label: '6. Profile' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Prominent Brand Logo + Interactive Auth Flow */}
      <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
        <div className="pb-5 mb-5 border-b border-[#E5E7EB]">
          <BrandLogo variant="prominent" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
          <div>
            <span className="text-xs font-semibold text-[#F26522]">
              Simulated Onboarding · No Real SMS Sent
            </span>
            <h1 className="font-display text-2xl font-bold text-[#111111]">
              Login, OTP & Verification Flow
            </h1>
          </div>
          {step !== 'phone' && (
            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setOtp('');
                setAppealSent(false);
              }}
              className="text-xs font-semibold text-[#F26522] underline"
            >
              Restart Flow
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {stepLabels.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                step === s.id
                  ? 'bg-[#F26522] text-white'
                  : 'bg-[#F7F7F5] text-[#6B7280] hover:text-[#111111]'
              }`}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setStep('blocked')}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
              step === 'blocked' || step === 'appeal'
                ? 'bg-red-700 text-white'
                : 'bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            Test Blocked Number
          </button>
        </div>

        <div className="mt-6">
          {step === 'phone' && (
            <form onSubmit={handlePhoneContinue} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Enter 10-Digit Mobile Number
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-[#E5E7EB] bg-[#F7F7F5] text-sm font-mono text-[#6B7280]">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9724022112"
                    className="flex-1 h-11 px-3 rounded-r-lg border border-[#E5E7EB] text-sm font-mono"
                  />
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setPhone('9724022112')}
                    className="text-[#F26522] font-medium underline"
                  >
                    Use Normal Number (9724022112)
                  </button>
                  <span className="text-[#6B7280]">·</span>
                  <button
                    type="button"
                    onClick={() => setPhone('9999900000')}
                    className="text-red-700 font-medium underline"
                  >
                    Use Blocked Broker Number (9999900000)
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] inline-flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                Send Demo OTP
              </button>
            </form>
          )}

          {step === 'otp' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3.5 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] text-xs text-[#111111]">
                Demo OTP for +91 {phone} is <strong className="font-mono text-[#F26522]">123456</strong>. No real SMS is sent.
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Enter 6-Digit Demo OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full h-11 px-4 rounded-lg border border-[#E5E7EB] font-mono text-lg tracking-widest"
                />
                <button
                  type="button"
                  onClick={() => setOtp('123456')}
                  className="mt-2 text-xs font-semibold text-[#F26522] underline"
                >
                  Auto-fill Demo OTP (123456)
                </button>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316]"
              >
                Verify OTP & Continue
              </button>
            </form>
          )}

          {step === 'blocked' && (
            <div className="space-y-4 p-5 rounded-lg bg-red-50 border border-red-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-lg font-bold text-red-900">
                    Number Restricted Under No-Broker Policy
                  </h2>
                  <p className="mt-1 text-sm text-red-800">
                    The mobile number +91 {phone} has been flagged in the ZERO BROKER PROPERTY blocklist due to suspected commercial brokerage activity.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('appeal')}
                  className="px-4 py-2 rounded-lg bg-red-700 text-white text-xs font-semibold hover:bg-red-800"
                >
                  Submit Unblock Appeal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhone('9724022112');
                    setStep('phone');
                  }}
                  className="px-4 py-2 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-900"
                >
                  Try Another Number
                </button>
              </div>
            </div>
          )}

          {step === 'appeal' && (
            <form onSubmit={handleAppealSubmit} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Blocked Number Appeal Form
              </h2>
              {appealSent ? (
                <div className="p-4 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] text-sm">
                  <div className="font-semibold text-[#111111]">Appeal Submitted to Admin Queue</div>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    Your appeal now appears inside Admin Console → Reports and Appeals.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-xs text-[#6B7280]">
                    Explain why +91 {phone} belongs to an individual property owner or genuine seeker.
                  </p>
                  <textarea
                    required
                    rows={3}
                    value={appealText}
                    onChange={(e) => setAppealText(e.target.value)}
                    placeholder="I am the direct owner of a 2 BHK flat in Vallabh Vidyanagar..."
                    className="w-full p-3 rounded-lg border border-[#E5E7EB] text-sm"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold"
                  >
                    Submit Appeal
                  </button>
                </>
              )}
            </form>
          )}

          {step === 'age' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Age Confirmation (18+)
              </h2>
              <p className="text-sm text-[#6B7280]">
                To submit enquiries, book property visits, or publish listings, you must confirm you are at least 18 years old.
              </p>
              <label className="flex items-start gap-3 p-4 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => setAgeConfirmed(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#F26522]"
                />
                <span className="text-sm text-[#111111]">
                  I confirm that I am 18 years of age or older.
                </span>
              </label>
              <button
                type="button"
                disabled={!ageConfirmed}
                onClick={() => setStep('consent')}
                className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold disabled:opacity-40"
              >
                Continue to Consent Screen
              </button>
            </div>
          )}

          {step === 'consent' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Privacy-First & Zero-Brokerage Consent
              </h2>
              <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] space-y-2 text-xs text-[#6B7280]">
                <p className="flex items-center gap-2 text-[#111111] font-semibold">
                  <Lock className="w-4 h-4 text-[#F26522]" /> Masked Phone & Guided Enquiries
                </p>
                <p>
                  We protect your phone number by default. I also declare that I am not acting as a commission broker and will respect ZERO BROKER PROPERTY&apos;s No-Broker Policy.
                </p>
              </div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#F26522]"
                />
                <span className="text-sm text-[#111111]">
                  I accept the Privacy Policy, Terms, and Zero-Brokerage Declaration.
                </span>
              </label>
              <button
                type="button"
                disabled={!consentChecked}
                onClick={() => setStep('intent')}
                className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold disabled:opacity-40"
              >
                Agree & Select Intent
              </button>
            </div>
          )}

          {step === 'intent' && (
            <div className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                What brings you to ZERO BROKER PROPERTY?
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  'Buy a Home / Flat',
                  'Rent a Flat / Home',
                  'Find a Single Room',
                  'Find a PG / Hostel',
                  'Find a Roommate',
                  'Sell / List My Property',
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedIntent(opt)}
                    className={`p-3.5 rounded-lg border text-left text-sm font-medium transition-colors ${
                      selectedIntent === opt
                        ? 'border-[#F26522] bg-[#FFF3EC] text-[#F26522]'
                        : 'border-[#E5E7EB] bg-white text-[#111111] hover:border-[#F26522]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setStep('profile')}
                className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold"
              >
                Continue to Profile Completion
              </button>
            </div>
          )}

          {step === 'profile' && (
            <form onSubmit={handleFinishProfile} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Complete Your Profile (L0 Verified)
              </h2>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Full Name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Primary Anand Locality
                </label>
                <input
                  value={locality}
                  onChange={(e) => setLocality(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold"
              >
                Finish Onboarding
              </button>
            </form>
          )}

          {step === 'complete' && (
            <div className="p-6 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] space-y-3">
              <div className="flex items-center gap-2 font-display text-lg font-bold text-[#111111]">
                <CheckCircle2 className="w-5 h-5 text-[#F26522]" />
                L0 Mobile Verification Complete
              </div>
              <p className="text-sm text-[#111111]">
                Signed in as <strong>{fullName}</strong> (+91 {phone}) · Intent: {selectedIntent}.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/seeker')}
                  className="px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold"
                >
                  Open Seeker Portal
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/owner/add')}
                  className="px-4 py-2 rounded-lg bg-white border border-[#E5E7EB] text-[#111111] text-xs font-semibold"
                >
                  Open Owner Listing Wizard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right: Instant Demo Role Switcher */}
      <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F26522]">
          <UserCheck className="w-4 h-4" />
          <span>Client Presentation Switcher</span>
        </div>
        <h2 className="mt-1 font-display text-xl font-bold text-[#111111]">
          Explore Any User Role Instantly
        </h2>
        <p className="mt-1 text-xs text-[#6B7280]">
          Jump straight into any role dashboard with live connected state across listings, enquiries, and approvals.
        </p>

        <div className="mt-5 space-y-3">
          {roleCards.map((rc) => {
            const active = currentRole === rc.role;
            return (
              <button
                key={rc.role}
                type="button"
                onClick={() => {
                  setCurrentRole(rc.role);
                  navigate(rc.route);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  active
                    ? 'border-[#F26522] bg-[#FFF3EC]/60'
                    : 'border-[#E5E7EB] bg-white hover:border-[#F26522]'
                }`}
              >
                <div>
                  <div className="font-display text-sm font-bold text-[#111111] flex items-center gap-2">
                    <span>{rc.title}</span>
                    {active && (
                      <span className="text-[11px] font-semibold text-[#F26522]">· Active</span>
                    )}
                  </div>
                  <div className="text-xs font-medium text-[#F26522] mt-0.5">{rc.person}</div>
                  <p className="text-xs text-[#6B7280] mt-1">{rc.desc}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-[#F26522] shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="mt-5 p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex items-start gap-2.5 text-xs text-[#6B7280]">
          <ShieldCheck className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
          <span>
            Try the end-to-end flow: Create a listing in Owner Portal → Approve it in Admin Console → Enquire as Seeker → Reply as Owner.
          </span>
        </div>
      </div>
    </div>
  );
};
