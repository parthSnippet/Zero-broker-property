import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  Flag,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  Phone,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { PLATFORM_PHASES, VERIFICATION_LEVEL_INFO } from '../../data/mockData';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { apiRequest } from '../../services/apiClient';
import { VerificationLevel } from '../../types/marketplace';
import { validateEmailOrPhone, validateRequired } from '../../utils/validators';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';

export const ListPropertyLandingPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const wizardTarget =
    isAuthenticated && user?.role === 'owner'
      ? '/owner/add'
      : '/login?next=/owner/add&intent=owner';
  const pgWizardTarget =
    isAuthenticated && user?.role === 'owner'
      ? '/owner/add?type=pg'
      : '/register?role=owner';

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 space-y-6 sm:space-y-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'List Property' }]} />
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-10">
        <p className="text-xs font-semibold text-[#F26522]">
          Direct Owner-to-Customer · Zero Commission
        </p>
      <h1 className="mt-2 font-display text-2xl sm:text-4xl font-bold text-[#111111]">
        Sell or Rent Out Your Property with Zero Brokerage
      </h1>
      <p className="mt-3 text-base text-[#6B7280] max-w-2xl leading-relaxed">
        Reach verified homebuyers, families, SPU & BVM students, and medical interns directly. No middlemen, no hidden percentage fee, and full control over visit slots.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to={wizardTarget}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316]"
        >
          <PlusCircle className="w-4 h-4" />
          {isAuthenticated && user?.role === 'owner'
            ? 'Start 8-Step Listing Wizard'
            : 'Sign In as Owner to List'}
        </Link>
        <Link
          to={pgWizardTarget}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5] text-sm font-semibold text-[#111111] hover:border-[#F26522]"
        >
          {isAuthenticated && user?.role === 'owner'
            ? 'List PG / Single Room'
            : 'Register Owner Account'}
        </Link>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[
        {
          step: '01. Complete 8-Step Details',
          desc: 'Enter category, Anand locality, photos, rules, and transparent pricing with zero brokerage declaration.',
        },
        {
          step: '02. Moderation & Verification',
          desc: 'Our admin queue reviews ownership documents and walkthrough video before publishing.',
        },
        {
          step: '03. Direct Enquiries & Visits',
          desc: 'Receive privacy-protected enquiries and visit slot bookings directly inside your Owner Lead Inbox.',
        },
      ].map((c) => (
        <div key={c.step} className="bg-white border border-[#E5E7EB] rounded-xl p-6">
          <h2 className="font-display text-base font-bold text-[#F26522]">{c.step}</h2>
          <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">{c.desc}</p>
        </div>
      ))}
    </div>
  </div>
  );
};

export const AboutUsPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 space-y-6 sm:space-y-8">
    <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8">
      <p className="text-xs font-semibold text-[#F26522]">About ZERO BROKER PROPERTY</p>
      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
        Built for Transparent, Broker-Free Living
      </h1>
      <p className="mt-4 text-sm text-[#6B7280] leading-relaxed">
        Anand and Vallabh Vidyanagar welcome thousands of university students, researchers, healthcare professionals, and growing families every year. ZERO BROKER PROPERTY replaces informal WhatsApp forwards and hefty brokerage commissions with verified, direct owner-to-customer discovery.
      </p>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6 border-t border-[#E5E7EB]">
        <div>
          <div className="font-display text-2xl font-bold text-[#F26522] tabular-nums">7</div>
          <div className="text-xs text-[#6B7280] mt-1">Anand & V V Nagar launch localities covered</div>
        </div>
        <div>
          <div className="font-display text-2xl font-bold text-[#F26522] tabular-nums">₹0</div>
          <div className="text-xs text-[#6B7280] mt-1">Brokerage charged to seekers or homeowners</div>
        </div>
        <div>
          <div className="font-display text-2xl font-bold text-[#F26522] tabular-nums">L0–L4</div>
          <div className="text-xs text-[#6B7280] mt-1">Multi-stage owner and field verification tiers</div>
        </div>
      </div>
    </div>

    <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8">
      <h2 className="font-display text-xl font-bold text-[#111111]">Platform Rollout Scope</h2>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-5">
        {PLATFORM_PHASES.map((ph) => (
          <div key={ph.phase} className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB]">
            <div className="font-display font-bold text-sm text-[#F26522]">
              {ph.phase} · {ph.status}
            </div>
            <ul className="mt-2 space-y-1 text-xs text-[#6B7280]">
              {ph.categories.map((c) => (
                <li key={c}>· {c}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ContactUsPage: React.FC = () => {
  const { createSupportTicket } = useMarketplace();
  const [name, setName] = useState('');
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [category, setCategory] = useState('General Enquiry');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    emailOrPhone?: string;
    message?: string;
  }>({});

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateRequired(name, 'Your Name', 2);
    const contactErr = validateEmailOrPhone(emailOrPhone);
    const msgErr = validateRequired(message, 'Message', 10);

    if (nameErr || contactErr || msgErr) {
      setErrors({
        name: nameErr || undefined,
        emailOrPhone: contactErr || undefined,
        message: msgErr || undefined,
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/api/contact', {
        method: 'POST',
        body: {
          name: name.trim(),
          emailOrPhone: emailOrPhone.trim(),
          message: message.trim(),
        },
      });
      if (!res.ok) {
        setErrors({
          name: res.fieldErrors?.name,
          emailOrPhone: res.fieldErrors?.emailOrPhone,
          message: res.fieldErrors?.message || res.error,
        });
        return;
      }

      setErrors({});
      createSupportTicket({
        category,
        subject: `Contact Form: ${name.trim()} (${emailOrPhone.trim()})`,
        description: message.trim(),
      });
      setSent(true);
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
      <div className="lg:col-span-5 space-y-5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
          Contact ZERO BROKER PROPERTY
        </h1>
        <p className="text-sm text-[#6B7280] leading-relaxed">
          Reach our Anand support desk for listing verification help, student PG onboarding, or policy clarifications.
        </p>
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#F26522] mt-1 shrink-0" />
            <div>
              <div className="font-semibold text-[#111111]">Anand Operations Hub</div>
              <div className="text-xs text-[#6B7280]">
                2nd Floor, Vidya Arcade, Mota Bazaar Road, Vallabh Vidyanagar, Anand 388120
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#F26522] shrink-0" />
            <span className="font-mono text-xs">+91 2692 230 000 (Demo Desk)</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#F26522] shrink-0" />
            <span className="text-xs break-all">support@zerobrokerproperty.demo</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8">
        <h2 className="font-display text-lg font-bold text-[#111111]">Send a Message</h2>
        {sent ? (
          <div className="mt-4 p-5 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF]">
            <div className="font-semibold text-[#111111]">Ticket Created in Helpdesk</div>
            <p className="mt-1 text-xs text-[#6B7280]">
              Your enquiry has been logged and is visible inside Admin Console → Helpdesk.
            </p>
            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-3 px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Your Name <span className="text-red-600">*</span>
                </label>
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  placeholder="Patel Parth"
                  className={`w-full h-10 px-3 rounded-lg border text-sm ${
                    errors.name ? 'border-red-500' : 'border-[#E5E7EB]'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-red-700">{errors.name}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Phone or Email <span className="text-red-600">*</span>
                </label>
                <input
                  value={emailOrPhone}
                  onChange={(e) => {
                    setEmailOrPhone(e.target.value);
                    if (errors.emailOrPhone) {
                      setErrors((prev) => ({ ...prev, emailOrPhone: undefined }));
                    }
                  }}
                  placeholder="name@example.com or 9825011223"
                  className={`w-full h-10 px-3 rounded-lg border text-sm ${
                    errors.emailOrPhone ? 'border-red-500' : 'border-[#E5E7EB]'
                  }`}
                />
                {errors.emailOrPhone && (
                  <p className="mt-1 text-xs font-medium text-red-700">{errors.emailOrPhone}</p>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">Topic</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
              >
                <option>General Enquiry</option>
                <option>Owner Verification Help</option>
                <option>PG Onboarding Support</option>
                <option>Report Broker Activity</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Message <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                }}
                placeholder="How can our team help? (minimum 10 characters)"
                className={`w-full p-3 rounded-lg border text-sm ${
                  errors.message ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {errors.message && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.message}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] disabled:opacity-60"
            >
              {submitting ? 'Validating & Submitting...' : 'Submit to Support Desk'}
            </button>
          </form>
        )}
      </div>
      </div>
    </div>
  );
};

export const FAQsPage: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const faqs = [
    {
      q: 'Does ZERO BROKER PROPERTY charge any brokerage from tenants or buyers?',
      a: 'No. ZERO BROKER PROPERTY is a strictly zero-brokerage platform. Property seekers and homebuyers pay ₹0 commission. Owners connect directly with verified seekers.',
    },
    {
      q: 'Are real estate brokers or agents allowed to post properties?',
      a: 'No. Broker accounts and commission-based listings are prohibited under our No-Broker Policy. Suspected broker phone numbers are flagged and blocked.',
    },
    {
      q: 'What do L0 to L4 verification levels mean in this demo?',
      a: 'L0 is mobile OTP verification, L1 is ID check, L2 is owner utility bill screening, L3 is walkthrough video moderation, and L4 indicates an in-person field agent visit. In this frontend prototype, verification workflows are simulated and do not represent legal title certification.',
    },
    {
      q: 'How can students find PGs or roommates near Vallabh Vidyanagar & Karamsad?',
      a: 'Use the Find a PG or Find a Roommate tabs in the top navigation. You can filter by locality (V V Nagar, Bakrol, Karamsad), budget, and lifestyle preferences.',
    },
    {
      q: 'When will Commercial Lease, Plots, and Farmhouses launch?',
      a: 'Phase 1 covers Flats, Houses, Single Rooms, PGs, Roommates, and Retail Shops. Commercial Lease (Phase 2) and Plots/Land/Farmhouses (Phase 3) are marked Coming Soon.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'FAQs' }]} />
      <div className="flex items-center gap-2 text-xs font-semibold text-[#F26522]">
        <HelpCircle className="w-4 h-4" />
        <span>Help & Answers</span>
      </div>
      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
        Frequently Asked Questions
      </h1>
      <div className="mt-6 space-y-3">
        {faqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={item.q}
              className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden transition-colors duration-150 hover:border-[#F26522]/50"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="w-full px-4 sm:px-6 py-3.5 sm:py-4 flex items-center justify-between gap-3 sm:gap-4 text-left font-display text-sm sm:text-base font-semibold text-[#111111] cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#F26522]' : 'text-[#6B7280]'
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 sm:px-6 pb-4 sm:pb-5 text-sm text-[#6B7280] leading-relaxed border-t border-[#E5E7EB] pt-3 animate-zbp-fade-up">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const HowVerificationWorksPage: React.FC = () => (
  <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 space-y-6 sm:space-y-8">
    <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'How Verification Works' }]} />
    <div>
      <p className="text-xs font-semibold text-[#F26522]">Trust & Transparency Framework</p>
      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
        How Verification Works (L0 to L4)
      </h1>
      <p className="mt-2 text-sm text-[#6B7280] max-w-2xl">
        Every account and listing moves through progressive checks. Note: In this interactive frontend demonstration, document checks and field visits are simulated for prototype evaluation and do not constitute legal property verification.
      </p>
    </div>

    <div className="space-y-4">
      {(['L0', 'L1', 'L2', 'L3', 'L4'] as VerificationLevel[]).map((lvl) => {
        const info = VERIFICATION_LEVEL_INFO[lvl];
        return (
          <div key={lvl} className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-sm font-display font-bold text-[#111111]">
                <ShieldCheck className="w-4 h-4 text-[#F26522]" />
                {info.label}
              </div>
              <p className="mt-1.5 text-sm text-[#111111]">{info.summary}</p>
              <p className="mt-1 text-xs text-[#6B7280]">Prototype Note: {info.demoNote}</p>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const NoBrokerPolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 space-y-6">
    <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'No-Broker Policy' }]} />
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8">
      <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F26522]">
        <ShieldAlert className="w-4 h-4" />
        <span>Zero-Tolerance Policy</span>
      </div>
      <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
        ZERO BROKER PROPERTY No-Broker Policy
      </h1>
      <p className="mt-3 text-sm text-[#6B7280] leading-relaxed">
        ZERO BROKER PROPERTY exists solely to connect genuine property owners directly with genuine customers. Brokers, sub-agents, and commission intermediaries are not permitted to list properties or solicit fees on the platform.
      </p>
      <ul className="mt-6 space-y-3 text-sm text-[#111111]">
        {[
          'Owners must declare direct ownership or authorized family management before submission.',
          'Duplicate phone numbers or listings demanding visiting fees or brokerage are auto-flagged for Admin Risk Management.',
          'Confirmed broker accounts are added to the Blocklist (try testing +91 99999 00000 in the Auth Demo).',
          'Seekers can report any commission demand directly from the Property Detail page or Report Property page.',
        ].map((line) => (
          <li key={line} className="flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#F26522] mt-0.5 shrink-0" />
            <span>{line}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

export const PricingPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const isOwner = isAuthenticated && user?.role === 'owner';

  return (
    <div className="max-w-5xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 space-y-6 sm:space-y-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Pricing' }]} />
      <div className="text-center max-w-2xl mx-auto">
        <p className="text-xs font-semibold text-[#F26522]">Transparent Plans · Demo Billing</p>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
          Free for Seekers. Free to List for Owners.
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Zero brokerage for everyone. Optional owner visibility boosts can be tested inside the Owner Dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            name: 'Property Seekers & Students',
            price: '₹0',
            cadence: 'Always Free',
            features: [
              'Unlimited property, room & PG search',
              'Direct owner enquiries & visit booking',
              'Roommate matching in Anand',
              'Zero commission or contact unlock fee',
            ],
            cta: 'Browse Properties',
            to: '/browse',
          },
          {
            name: 'Direct Owner Standard',
            price: '₹0',
            cadence: 'Launch Offer · Anand',
            features: [
              'List flats, rooms, PGs & shops free',
              'L0–L3 moderation & verification',
              'Owner Lead Inbox & Visit Slot manager',
              'PG bed availability tracker',
            ],
            cta: 'List Your Property',
            to: isOwner ? '/owner/add' : '/login?next=/owner/add&intent=owner',
            highlight: true,
          },
          {
            name: 'Owner Locality Spotlight (Demo)',
            price: '₹499',
            cadence: '14-Day Boost (Simulated)',
            features: [
              'Priority placement in Anand search',
              'Priority L4 field agent visit slot',
              'Performance views & enquiry analytics',
              'Downloadable demo invoice',
            ],
            cta: 'Explore in Owner Portal',
            to: isOwner ? '/owner' : '/login?next=/owner&intent=owner',
          },
        ].map((plan) => (
        <div
          key={plan.name}
          className={`rounded-xl p-6 flex flex-col justify-between border ${
            plan.highlight
              ? 'bg-[#111111] text-white border-[#111111]'
              : 'bg-white text-[#111111] border-[#E5E7EB]'
          }`}
        >
          <div>
            <div className={`text-xs font-semibold ${plan.highlight ? 'text-[#FFB21A]' : 'text-[#6B7280]'}`}>
              {plan.name}
            </div>
            <div className="mt-2 font-display text-3xl font-bold tabular-nums">{plan.price}</div>
            <div className={`text-xs mt-1 ${plan.highlight ? 'text-[#D1D5DB]' : 'text-[#6B7280]'}`}>
              {plan.cadence}
            </div>
            <ul className="mt-6 space-y-2.5 text-sm">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${plan.highlight ? 'text-[#FFB21A]' : 'text-[#F26522]'}`} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link
            to={plan.to}
            className={`mt-6 py-2.5 px-4 rounded-lg text-center text-sm font-semibold transition-colors ${
              plan.highlight
                ? 'bg-[#F26522] text-white hover:bg-[#D95316]'
                : 'bg-[#111111] text-white hover:bg-[#1F2937]'
            }`}
          >
            {plan.cta}
          </Link>
        </div>
      ))}
      </div>
    </div>
  );
};

export const PrivacyPolicyPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
    <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]} />
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8 space-y-4">
      <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F26522]">
        <Lock className="w-4 h-4" />
        <span>Privacy-First Architecture</span>
      </div>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">Privacy Policy</h1>
      <p className="text-sm text-[#6B7280] leading-relaxed">
        ZERO BROKER PROPERTY is designed around privacy-first communication. Mobile numbers are masked on public property pages and roommate directories so neither seekers nor owners receive unsolicited spam calls.
      </p>
      <p className="text-sm text-[#6B7280] leading-relaxed">
        In this interactive frontend demonstration, all entries (such as mock listings, enquiries, and role switches) are stored locally in your browser&apos;s localStorage and are never transmitted to any external server or third-party SMS gateway.
      </p>
    </div>
  </div>
);

export const TermsPage: React.FC = () => (
  <div className="max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
    <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Terms & Conditions' }]} />
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8 space-y-4">
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">Terms and Conditions</h1>
      <p className="text-sm text-[#6B7280] leading-relaxed">
        1. Eligibility: Users must be 18 years or older to list properties, book visits, or submit rental/purchase enquiries.
      </p>
      <p className="text-sm text-[#6B7280] leading-relaxed">
        2. Direct Owner Rule: Only direct property owners, authorized family custodians, or verified PG operators may publish listings during Phase 1 in Anand.
      </p>
      <p className="text-sm text-[#6B7280] leading-relaxed">
        3. Prototype Disclaimer: This application is an interactive frontend prototype using mock data. Verification badges (L0–L4) demonstrate intended platform workflows and do not represent legal title opinions or background checks.
      </p>
    </div>
  </div>
);

export const ReportPropertyPage: React.FC = () => {
  const { properties, submitReportOrAppeal } = useMarketplace();
  const [propertyId, setPropertyId] = useState(properties[0]?.id || 'PROP-1001');
  const [reason, setReason] = useState('Suspected Broker / Commission Demand');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<{ propertyId?: string; details?: string }>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const propErr = validateRequired(propertyId, 'Listing');
    const detailsErr = validateRequired(details, 'Report details', 10);

    if (propErr || detailsErr) {
      setErrors({
        propertyId: propErr || undefined,
        details: detailsErr || undefined,
      });
      return;
    }

    setErrors({});
    const target = properties.find((p) => p.id === propertyId);
    submitReportOrAppeal({
      type: 'Property Report',
      targetId: propertyId,
      targetTitle: target ? `${propertyId} · ${target.title}` : propertyId,
      submittedBy: 'Community Reporter (Demo)',
      reason,
      details: details.trim(),
    });
    setSubmitted(true);
    setDetails('');
  };

  return (
    <div className="max-w-3xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Report Property' }]} />
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-red-700">
          <Flag className="w-4 h-4" />
          <span>Trust & Safety</span>
        </div>
        <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111111]">Report a Property</h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Spot a broker posing as an owner, inaccurate rent, or unavailable listing? Submit a report directly to our Admin Moderation queue.
        </p>

        {submitted ? (
          <div className="mt-6 p-4 sm:p-5 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF]">
            <div className="font-semibold text-[#111111]">Report Submitted</div>
            <p className="mt-1 text-xs text-[#6B7280]">
              You can inspect and resolve this report inside Admin Console → Reports and Appeals.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                to="/admin"
                className="px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold"
              >
                View in Admin Console
              </Link>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-lg bg-white border border-[#E5E7EB] text-xs font-semibold"
              >
                Report Another
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Select Listing <span className="text-red-600">*</span>
              </label>
              <select
                value={propertyId}
                onChange={(e) => {
                  setPropertyId(e.target.value);
                  if (errors.propertyId) setErrors((prev) => ({ ...prev, propertyId: undefined }));
                }}
                className={`w-full h-10 px-3 rounded-lg border text-sm bg-white ${
                  errors.propertyId ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.title} ({p.locality})
                  </option>
                ))}
              </select>
              {errors.propertyId && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.propertyId}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
              >
                <option>Suspected Broker / Commission Demand</option>
                <option>Already Rented / Sold</option>
                <option>Incorrect Price or Deposit</option>
                <option>Wrong Address or Fake Photos</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Details <span className="text-red-600">*</span>
              </label>
              <textarea
                rows={4}
                value={details}
                onChange={(e) => {
                  setDetails(e.target.value);
                  if (errors.details) setErrors((prev) => ({ ...prev, details: undefined }));
                }}
                placeholder="Share exact details so our team can verify (minimum 10 characters)..."
                className={`w-full p-3 rounded-lg border text-sm ${
                  errors.details ? 'border-red-500' : 'border-[#E5E7EB]'
                }`}
              />
              {errors.details && (
                <p className="mt-1 text-xs font-medium text-red-700">{errors.details}</p>
              )}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-red-700 text-white text-sm font-semibold hover:bg-red-800"
            >
              Submit Listing Report
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
