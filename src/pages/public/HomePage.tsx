import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BedDouble,
  Building2,
  CheckCircle2,
  GraduationCap,
  Home,
  KeyRound,
  Lock,
  MapPin,
  PlusCircle,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  ANAND_LOCALITIES,
  IMG_HERO,
  PLATFORM_PHASES,
  VERIFICATION_LEVEL_INFO,
} from '../../data/mockData';
import { useMarketplace } from '../../context/MarketplaceContext';
import { PropertyCard } from '../../components/common/PropertyCard';
import { PropertyImage } from '../../components/common/UIPrimitives';
import { AnandLocality, ListingIntent } from '../../types/marketplace';

export const HomePage: React.FC = () => {
  const { properties, selectedLocality, setSelectedLocality } = useMarketplace();
  const navigate = useNavigate();

  const [heroIntent, setHeroIntent] = useState<ListingIntent | 'all'>('rent');
  const [heroQuery, setHeroQuery] = useState('');

  const approvedProperties = properties.filter((p) => p.approvalStatus === 'Approved');
  const featuredProperties = approvedProperties
    .filter((p) =>
      selectedLocality === 'All Anand' ? true : p.locality === selectedLocality
    )
    .slice(0, 6);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedLocality !== 'All Anand') params.set('locality', selectedLocality);
    if (heroQuery.trim()) params.set('q', heroQuery.trim());
    const routeMap: Record<string, string> = {
      all: '/browse',
      buy: '/buy',
      rent: '/rent',
      room: '/rooms',
      pg: '/pg',
    };
    const base = routeMap[heroIntent] || '/browse';
    navigate(`${base}${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const entryPoints = [
    {
      title: 'Buy Property',
      subtitle: 'Flats & independent houses direct from owners',
      to: '/buy',
      icon: Home,
    },
    {
      title: 'Rent Property',
      subtitle: 'Family apartments & retail shops in Anand',
      to: '/rent',
      icon: KeyRound,
    },
    {
      title: 'Find a Room',
      subtitle: 'Private single rooms near V V Nagar & BVM',
      to: '/rooms',
      icon: BedDouble,
    },
    {
      title: 'Find a PG',
      subtitle: 'Verified twin & triple sharing PGs with meals',
      to: '/pg',
      icon: Building2,
    },
    {
      title: 'Find a Roommate',
      subtitle: 'Match with verified students & professionals',
      to: '/roommates',
      icon: Users,
    },
    {
      title: 'Sell / Rent Out Property',
      subtitle: '8-step owner listing wizard with zero fee',
      to: '/owner/add',
      icon: PlusCircle,
    },
    {
      title: 'List PG / Room',
      subtitle: 'Manage PG bed sharing inventory & enquiries',
      to: '/owner/add?type=pg',
      icon: GraduationCap,
    },
  ];

  const getLocalityCount = (loc: AnandLocality) =>
    approvedProperties.filter((p) => p.locality === loc).length;

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#F26522]">
              <span>Buy | Sell | Rent</span>
              <span aria-hidden="true" className="text-[#E5E7EB]">·</span>
              <span className="text-[#111111]">Direct Owner-to-Customer Connection</span>
              <span aria-hidden="true" className="text-[#E5E7EB]">·</span>
              <span className="text-[#6B7280]">Anand, Gujarat</span>
            </div>

            <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-[#111111] leading-[1.14] tracking-tight text-balance">
              Transparent Property Discovery in Anand — With Zero Brokerage.
            </h1>

            <p className="mt-4 text-base text-[#6B7280] leading-relaxed max-w-2xl">
              Buy, sell, or rent verified properties directly from homeowners across Vallabh Vidyanagar, Bakrol, Karamsad, and Sardar Ganj. Privacy-first enquiries, student-ready rooms, and ₹0 middleman commission.
            </p>

            {/* Search & Location Selector Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-7 bg-[#F7F7F5] border border-[#E5E7EB] rounded-xl p-3 sm:p-4"
            >
              <div className="flex flex-wrap items-center gap-1.5 pb-3 mb-3 border-b border-[#E5E7EB]">
                {(
                  [
                    { id: 'rent', label: 'Rent' },
                    { id: 'buy', label: 'Buy' },
                    { id: 'room', label: 'Single Room' },
                    { id: 'pg', label: 'PG / Hostel' },
                    { id: 'all', label: 'All Listings' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setHeroIntent(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      heroIntent === tab.id
                        ? 'bg-[#F26522] text-white'
                        : 'text-[#6B7280] hover:bg-white hover:text-[#111111]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <div className="sm:col-span-4 relative">
                  <MapPin className="w-4 h-4 text-[#F26522] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    aria-label="Select locality in Anand"
                    value={selectedLocality}
                    onChange={(e) =>
                      setSelectedLocality(e.target.value as AnandLocality | 'All Anand')
                    }
                    className="w-full h-11 pl-9 pr-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#111111]"
                  >
                    <option value="All Anand">All Anand Localities</option>
                    {ANAND_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-5 relative">
                  <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search 2 BHK, BVM, Karamsad PG..."
                    className="w-full h-11 pl-9 pr-3 rounded-lg bg-white border border-[#E5E7EB] text-sm text-[#111111] placeholder:text-[#6B7280]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    className="w-full h-11 px-4 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] transition-colors whitespace-nowrap"
                  >
                    Search Homes
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-64 sm:h-80 lg:h-full min-h-[300px] rounded-xl overflow-hidden border border-[#E5E7EB]">
              <PropertyImage
                src={IMG_HERO}
                alt="Verified residential apartment complex in Anand, Gujarat"
                className="w-full h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <p className="text-xs font-semibold text-[#FFB21A]">
                  ZERO BROKER PROPERTY · Verified Listings
                </p>
                <p className="mt-1 font-display text-lg font-semibold leading-snug">
                  Direct Owner Homes & Student Housing across 7 Anand Localities
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seven Entry-Point Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              Buy, Sell, Rent & Student Housing
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Choose from all seven owner-direct housing and property pathways.
            </p>
          </div>
          <Link
            to="/browse"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F26522] hover:underline"
          >
            Explore all listings <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {entryPoints.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                to={card.to}
                className="group bg-white border border-[#E5E7EB] rounded-xl p-5 hover:border-[#F26522] hover:shadow-xs transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#FFF3EC] text-[#F26522] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#6B7280] group-hover:text-[#F26522] group-hover:translate-x-0.5 transition-all" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#111111] group-hover:text-[#F26522]">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#6B7280] leading-relaxed">
                    {card.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}

          <Link
            to="/how-verification-works"
            className="group bg-[#111111] text-white rounded-xl p-5 hover:bg-[#1F2937] transition-colors flex flex-col justify-between gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#F26522] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <ArrowRight className="w-4 h-4 text-[#FFB21A] group-hover:translate-x-0.5 transition-transform" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold">
                L0–L4 Verification Standard
              </h3>
              <p className="mt-1 text-xs text-[#D1D5DB] leading-relaxed">
                See how we screen owners, walkthrough videos & field visits to block brokers.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Popular Localities in Anand */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              Popular Localities in Anand
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Jump directly to verified listings in student hubs and family neighbourhoods.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {ANAND_LOCALITIES.map((loc) => {
            const count = getLocalityCount(loc);
            return (
              <button
                key={loc}
                type="button"
                onClick={() => {
                  setSelectedLocality(loc);
                  navigate(`/browse?locality=${encodeURIComponent(loc)}`);
                }}
                className="text-left bg-white border border-[#E5E7EB] rounded-lg p-3.5 hover:border-[#F26522] hover:bg-[#FFF3EC]/50 transition-colors"
              >
                <div className="font-display text-sm font-semibold text-[#111111] truncate">
                  {loc}
                </div>
                <div className="mt-1 text-xs text-[#6B7280] tabular-nums">
                  {count} {count === 1 ? 'listing' : 'listings'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured Verified Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              Featured Verified Listings
              {selectedLocality !== 'All Anand' ? ` in ${selectedLocality}` : ''}
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Verified by ZERO BROKER PROPERTY moderators · Direct owner contact · ₹0 brokerage.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {selectedLocality !== 'All Anand' && (
              <button
                type="button"
                onClick={() => setSelectedLocality('All Anand')}
                className="text-xs font-medium text-[#6B7280] hover:text-[#111111] underline"
              >
                Show all Anand
              </button>
            )}
            <Link
              to="/browse"
              className="px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#111111] hover:border-[#F26522] transition-colors"
            >
              View All ({approvedProperties.length})
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProperties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>

      {/* Zero Brokerage & Student-Friendly Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F26522]">
              <Lock className="w-4 h-4" />
              <span>Zero-Brokerage & Privacy-First Guarantee</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-[#111111]">
              Why Families & Owners Choose Direct Connection
            </h3>
            <div className="mt-5 space-y-4">
              {[
                {
                  title: 'Strictly No Brokers Allowed',
                  desc: 'Every owner screens through utility bill & phone verification. Suspected broker accounts are blocked immediately.',
                },
                {
                  title: 'Masked Phone Numbers & Guided Chat',
                  desc: 'Your personal mobile stays private until you confirm an owner enquiry or property visit slot.',
                },
                {
                  title: 'Save ₹12,000 to ₹90,000+ in Commission',
                  desc: 'Pay zero brokerage on rentals, PGs, and home purchases across Anand.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-[#111111]">{item.title}</div>
                    <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Link
                to="/no-broker-policy"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F26522] hover:underline"
              >
                Read our No-Broker Policy <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F26522]">
              <GraduationCap className="w-4 h-4" />
              <span>Built for V V Nagar & Karamsad Students</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-[#111111]">
              Student-Friendly Housing Around SPU, BVM & PSMC
            </h3>
            <div className="mt-5 space-y-4">
              {[
                {
                  title: 'Walkable Campus Filters & Clear Rules',
                  desc: 'See exact distance from Mota Bazaar, BVM, ADIT, and Karamsad Hospital along with transparent house rules upfront.',
                },
                {
                  title: 'Live PG Bed Sharing & Meal Plans',
                  desc: 'Compare Double & Triple sharing beds, AC availability, and included meals before visiting.',
                },
                {
                  title: 'Verified Student Roommate Matching',
                  desc: 'Match by college, food preference, study habits, and budget without unverified social media groups.',
                },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-[#111111]">{item.title}</div>
                    <p className="text-xs text-[#6B7280] mt-0.5 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/pg"
                className="px-4 py-2 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] transition-colors"
              >
                Browse Student PGs
              </Link>
              <Link
                to="/roommates"
                className="px-4 py-2 rounded-lg bg-white border border-[#E5E7EB] text-[#111111] text-sm font-semibold hover:border-[#F26522] transition-colors"
              >
                Find a Roommate
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How Verification Works (L0-L4) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#111111]">
              How Our 5-Tier Verification Works
            </h2>
            <p className="mt-1 text-sm text-[#6B7280]">
              Progressive trust checks from mobile OTP to in-person Anand field visits (demonstration workflow).
            </p>
          </div>
          <Link
            to="/how-verification-works"
            className="text-sm font-semibold text-[#F26522] hover:underline"
          >
            Full Verification Guide
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {(['L0', 'L1', 'L2', 'L3', 'L4'] as const).map((lvl, idx) => {
            const info = VERIFICATION_LEVEL_INFO[lvl];
            return (
              <div
                key={lvl}
                className="bg-white border border-[#E5E7EB] rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs font-mono font-semibold text-[#F26522]">
                    Step 0{idx + 1} · {lvl}
                  </div>
                  <h3 className="mt-1.5 font-display text-base font-semibold text-[#111111]">
                    {info.label.replace(`${lvl}: `, '')}
                  </h3>
                  <p className="mt-2 text-xs text-[#6B7280] leading-relaxed">{info.summary}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Phase Roadmap */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
        <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-[#111111]">
            Platform Rollout Roadmap
          </h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            Phase 1 categories are live across Anand today. Commercial leases and land categories launch in upcoming phases.
          </p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {PLATFORM_PHASES.map((p) => (
              <div key={p.phase} className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-[#111111]">{p.phase}</span>
                  <span
                    className={`text-xs font-semibold ${
                      p.status === 'Live in Anand' ? 'text-[#F26522]' : 'text-[#6B7280]'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <ul className="mt-3 space-y-1.5 text-xs text-[#6B7280]">
                  {p.categories.map((cat) => (
                    <li key={cat}>· {cat}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
