import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  Home as HomeIcon,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { ANAND_LOCALITIES, IMG_HERO } from '../mock';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../context/LanguageContext';
import { useRevealOnScroll } from '../hooks/useRevealOnScroll';
import { useMarketplace } from '../context/MarketplaceContext';
import {
  propertyService,
  type PropertyCategoryBucket,
} from '../services/propertyService';
import { PropertyCard } from '../components/property/PropertyCard';
import { EmptyState } from '../components/common/EmptyState';
import { Button } from '../components/common/Button';
import { AnandLocality, FurnishingType, PropertyType } from '../types/marketplace';

type HeroSearchCategory = 'buy' | 'rent' | 'rooms_pg';

export const Home: React.FC = () => {
  const { properties, selectedLocality, setSelectedLocality } = useMarketplace();
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const CATEGORY_TABS: {
    id: PropertyCategoryBucket;
    label: string;
    viewAllTo: string;
    viewAllLabel: string;
  }[] = useMemo(
    () => [
      { id: 'buy', label: t.home.tabBuy, viewAllTo: '/buy', viewAllLabel: t.home.viewAllBuy },
      { id: 'rent', label: t.home.tabRent, viewAllTo: '/rent', viewAllLabel: t.home.viewAllRent },
      {
        id: 'hostel',
        label: t.home.tabHostels,
        viewAllTo: '/pg?stay=hostel',
        viewAllLabel: t.home.viewAllHostels,
      },
      { id: 'pg', label: t.home.tabPgs, viewAllTo: '/pg?stay=pg', viewAllLabel: t.home.viewAllPgs },
      { id: 'room', label: t.home.tabRooms, viewAllTo: '/rooms', viewAllLabel: t.home.viewAllRooms },
    ],
    [t]
  );

  // Hero dynamic search state
  const [searchCategory, setSearchCategory] = useState<HeroSearchCategory>('rent');
  const [heroType, setHeroType] = useState<PropertyType | 'All' | 'Hostel'>('All');
  const [heroBudget, setHeroBudget] = useState<string>('');
  const [heroSecondaryFilter, setHeroSecondaryFilter] = useState<string>('All');
  const [heroQuery, setHeroQuery] = useState('');

  // Segregated category discovery tab
  const [activeCategoryTab, setActiveCategoryTab] = useState<PropertyCategoryBucket>('rent');

  const featuredReveal = useRevealOnScroll<HTMLElement>();
  const whyReveal = useRevealOnScroll<HTMLElement>();
  const howReveal = useRevealOnScroll<HTMLElement>();
  const ctaReveal = useRevealOnScroll<HTMLElement>();

  const approvedProperties = useMemo(
    () => propertyService.getApprovedProperties(properties),
    [properties]
  );

  const featuredProperties = useMemo(
    () => propertyService.getFeaturedProperties(properties, selectedLocality, 3),
    [properties, selectedLocality]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<PropertyCategoryBucket, number> = {
      buy: 0,
      rent: 0,
      hostel: 0,
      pg: 0,
      room: 0,
    };
    CATEGORY_TABS.forEach((tab) => {
      counts[tab.id] = propertyService.getPropertiesByCategoryBucket(
        properties,
        tab.id,
        selectedLocality
      ).length;
    });
    return counts;
  }, [properties, selectedLocality]);

  const activeCategoryListings = useMemo(
    () =>
      propertyService.getPropertiesByCategoryBucket(
        properties,
        activeCategoryTab,
        selectedLocality
      ),
    [properties, activeCategoryTab, selectedLocality]
  );

  const activeCategoryMeta =
    CATEGORY_TABS.find((t) => t.id === activeCategoryTab) || CATEGORY_TABS[1];

  const handleCategorySwitch = (nextCat: HeroSearchCategory) => {
    setSearchCategory(nextCat);
    setHeroType('All');
    setHeroBudget('');
    setHeroSecondaryFilter('All');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();

    if (selectedLocality !== 'All Anand') {
      params.set('locality', selectedLocality);
    }
    if (heroQuery.trim()) {
      params.set('q', heroQuery.trim());
    }

    let baseRoute = '/rent';
    if (searchCategory === 'buy') {
      baseRoute = '/buy';
      if (heroType !== 'All' && heroType !== 'Hostel') {
        params.set('type', heroType);
      }
      if (heroBudget === 'under_50l') params.set('maxBudget', '5000000');
      if (heroBudget === '50l_75l') {
        params.set('minBudget', '5000000');
        params.set('maxBudget', '7500000');
      }
      if (heroBudget === 'above_75l') params.set('minBudget', '7500000');
      if (heroSecondaryFilter !== 'All') {
        params.set('bedrooms', heroSecondaryFilter);
      }
    } else if (searchCategory === 'rent') {
      baseRoute = '/rent';
      if (heroType !== 'All' && heroType !== 'Hostel') {
        params.set('type', heroType);
      }
      if (heroBudget === 'under_15k') params.set('maxBudget', '15000');
      if (heroBudget === '15k_25k') {
        params.set('minBudget', '15000');
        params.set('maxBudget', '25000');
      }
      if (heroBudget === 'above_25k') params.set('minBudget', '25000');
      if (heroSecondaryFilter !== 'All') {
        params.set('furnishing', heroSecondaryFilter as FurnishingType);
      }
    } else {
      // Rooms & PG category routing
      if (heroType === 'Single Room') {
        baseRoute = '/rooms';
      } else if (heroType === 'Hostel') {
        baseRoute = '/pg';
        params.set('stay', 'hostel');
      } else if (heroType === 'PG / Hostel') {
        baseRoute = '/pg';
        params.set('stay', 'pg');
      } else {
        baseRoute = '/pg';
      }
      if (heroBudget === 'under_6k') params.set('maxBudget', '6000');
      if (heroBudget === '6k_8k') {
        params.set('minBudget', '6000');
        params.set('maxBudget', '8000');
      }
      if (heroBudget === 'above_8k') params.set('minBudget', '8000');
      if (heroSecondaryFilter === 'student') {
        params.set('studentOnly', '1');
      }
    }

    navigate(`${baseRoute}${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const ownerAddTarget = isAuthenticated
    ? '/owner/add'
    : '/login?next=/owner/add&intent=owner';

  return (
    <div>
      {/* 1. Hero Section & Dynamic Property Search */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="zbp-container py-4 sm:py-9 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7">
              <h1 className="font-display text-[1.5rem] min-[380px]:text-[1.75rem] sm:text-4xl lg:text-[2.65rem] xl:text-[2.95rem] font-extrabold text-[#111111] leading-[1.12] tracking-tight text-balance">
                {t.home.heroTitlePrefix}{' '}
                <span className="text-[#F26522] block sm:inline">{t.home.heroTitleAccent}</span>
              </h1>

              <p className="mt-2 sm:mt-4 text-[13px] sm:text-base lg:text-[1.0625rem] text-[#6B7280] leading-snug sm:leading-relaxed max-w-xl">
                {t.home.heroSubtitle}
              </p>

              <div className="mt-3.5 sm:mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                <Link
                  to="/browse"
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 sm:h-11 px-2.5 sm:px-5 rounded-lg bg-[#F26522] text-white text-xs sm:text-sm font-semibold hover:bg-[#D95316] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                >
                  <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="sm:hidden">
                    {t.home.exploreShort} ({approvedProperties.length})
                  </span>
                  <span className="hidden sm:inline">
                    {t.home.exploreAll} ({approvedProperties.length})
                  </span>
                </Link>
                <Link
                  to={ownerAddTarget}
                  className="inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 sm:h-11 px-2.5 sm:px-5 rounded-lg border border-[#E5E7EB] bg-white text-xs sm:text-sm font-semibold text-[#111111] hover:border-[#F26522] hover:text-[#F26522] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  <span className="sm:hidden">{t.home.listFreeShort}</span>
                  <span className="hidden sm:inline">{t.home.listFree}</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="group relative rounded-xl sm:rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#F7F7F5] aspect-[16/8.5] sm:aspect-[16/10] lg:aspect-[16/11] shadow-xs">
                <img
                  src={IMG_HERO}
                  alt="Residential homes and apartments in Anand available directly from owners"
                  className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.025]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111111]/90 via-[#111111]/45 to-transparent p-2.5 sm:p-4 lg:p-5 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10.5px] sm:text-xs font-semibold text-[#FFB21A]">
                      {t.home.heroBadgeTitle}
                    </div>
                    <div className="text-[11.5px] sm:text-sm font-semibold text-white leading-snug truncate sm:whitespace-normal">
                      {approvedProperties.length} {t.home.heroBadgeSubtitle}
                    </div>
                  </div>
                  <Link
                    to="/how-verification-works"
                    className="inline-flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/95 text-[#111111] text-[10.5px] sm:text-xs font-semibold hover:bg-white active:scale-[0.98] transition-all duration-150 shrink-0 whitespace-nowrap"
                  >
                    <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#F26522] shrink-0" />
                    {t.home.verifiedTag}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Category-Driven Property Search Bar */}
          <div className="mt-4 sm:mt-8 lg:mt-10 bg-[#F7F7F5] border border-[#E5E7EB] rounded-xl sm:rounded-2xl p-3 sm:p-5 lg:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-3 pb-2.5 sm:pb-4 border-b border-[#E5E7EB]">
              <div
                className="grid grid-cols-3 sm:inline-flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto"
                role="tablist"
                aria-label="Property search category"
              >
                {(
                  [
                    { id: 'buy', label: t.home.searchTabBuy },
                    { id: 'rent', label: t.home.searchTabRent },
                    { id: 'rooms_pg', label: t.home.searchTabRoomsPg },
                  ] as const
                ).map((tab) => {
                  const active = searchCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleCategorySwitch(tab.id)}
                      className={`px-1.5 min-[380px]:px-2.5 sm:px-4 py-2 rounded-lg text-[11px] min-[380px]:text-xs sm:text-sm font-semibold whitespace-nowrap text-center transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-white shadow-xs'
                          : 'bg-white text-[#6B7280] border border-[#E5E7EB] hover:border-[#F26522] hover:text-[#111111]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
              <span key={searchCategory} className="text-[11.5px] sm:text-xs text-[#6B7280] animate-zbp-fade-up">
                {searchCategory === 'buy'
                  ? t.home.searchHintBuy
                  : searchCategory === 'rent'
                  ? t.home.searchHintRent
                  : t.home.searchHintRoomsPg}
              </span>
            </div>

            <form
              key={searchCategory}
              onSubmit={handleSearchSubmit}
              className="mt-3 sm:mt-4 grid grid-cols-2 lg:grid-cols-12 gap-2 sm:gap-3 items-end animate-zbp-fade-up"
            >
              {/* Location */}
              <div className="col-span-1 lg:col-span-3">
                <label
                  htmlFor="hero-location"
                  className="block text-[11px] sm:text-xs font-medium text-[#6B7280] mb-1 sm:mb-1.5 truncate"
                >
                  {t.home.locationLabel}
                </label>
                <div className="relative">
                  <select
                    id="hero-location"
                    value={selectedLocality}
                    onChange={(e) =>
                      setSelectedLocality(e.target.value as AnandLocality | 'All Anand')
                    }
                    className="w-full h-9 sm:h-11 pl-2.5 pr-7 sm:pl-3.5 sm:pr-9 rounded-lg border border-[#E5E7EB] bg-white text-xs sm:text-sm font-medium text-[#111111] appearance-none truncate focus:outline-none focus:ring-2 focus:ring-[#F26522]/30 focus:border-[#F26522] cursor-pointer"
                  >
                    <option value="All Anand">{t.home.allAnandLocalities}</option>
                    {ANAND_LOCALITIES.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6B7280] absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Property Type (Dynamic per Category) */}
              <div className="col-span-1 lg:col-span-2">
                <label
                  htmlFor="hero-type"
                  className="block text-[11px] sm:text-xs font-medium text-[#6B7280] mb-1 sm:mb-1.5 truncate"
                >
                  {searchCategory === 'rooms_pg' ? t.home.stayTypeLabel : t.home.propertyTypeLabel}
                </label>
                <div className="relative">
                  <select
                    id="hero-type"
                    value={heroType}
                    onChange={(e) =>
                      setHeroType(e.target.value as PropertyType | 'All' | 'Hostel')
                    }
                    className="w-full h-9 sm:h-11 pl-2.5 pr-7 sm:pl-3.5 sm:pr-9 rounded-lg border border-[#E5E7EB] bg-white text-xs sm:text-sm font-medium text-[#111111] appearance-none truncate focus:outline-none focus:ring-2 focus:ring-[#F26522]/30 focus:border-[#F26522] cursor-pointer"
                  >
                    {searchCategory === 'rooms_pg' ? (
                      <>
                        <option value="All">{t.home.allRoomsPg}</option>
                        <option value="Single Room">Single Room</option>
                        <option value="PG / Hostel">PG Accommodation</option>
                        <option value="Hostel">Student Hostel</option>
                      </>
                    ) : (
                      <>
                        <option value="All">{t.home.allTypes}</option>
                        <option value="Apartment">Apartment / Flat</option>
                        <option value="Independent House">Independent House</option>
                        <option value="Commercial Shop">Commercial Shop</option>
                      </>
                    )}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6B7280] absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Budget (Dynamic per Category) */}
              <div className="col-span-1 lg:col-span-2">
                <label
                  htmlFor="hero-budget"
                  className="block text-[11px] sm:text-xs font-medium text-[#6B7280] mb-1 sm:mb-1.5 truncate"
                >
                  {searchCategory === 'buy' ? t.home.purchaseBudgetLabel : t.home.monthlyBudgetLabel}
                </label>
                <div className="relative">
                  <select
                    id="hero-budget"
                    value={heroBudget}
                    onChange={(e) => setHeroBudget(e.target.value)}
                    className="w-full h-9 sm:h-11 pl-2.5 pr-7 sm:pl-3.5 sm:pr-9 rounded-lg border border-[#E5E7EB] bg-white text-xs sm:text-sm font-medium text-[#111111] appearance-none truncate focus:outline-none focus:ring-2 focus:ring-[#F26522]/30 focus:border-[#F26522] cursor-pointer"
                  >
                    <option value="">{t.home.anyBudget}</option>
                    {searchCategory === 'buy' && (
                      <>
                        <option value="under_50l">Up to ₹50 Lakh</option>
                        <option value="50l_75l">₹50 Lakh – ₹75 Lakh</option>
                        <option value="above_75l">Above ₹75 Lakh</option>
                      </>
                    )}
                    {searchCategory === 'rent' && (
                      <>
                        <option value="under_15k">Up to ₹15,000/mo</option>
                        <option value="15k_25k">₹15,000 – ₹25,000/mo</option>
                        <option value="above_25k">Above ₹25,000/mo</option>
                      </>
                    )}
                    {searchCategory === 'rooms_pg' && (
                      <>
                        <option value="under_6k">Up to ₹6,000/mo</option>
                        <option value="6k_8k">₹6,000 – ₹8,000/mo</option>
                        <option value="above_8k">Above ₹8,000/mo</option>
                      </>
                    )}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6B7280] absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Property-Specific Filter (BHK / Furnishing / Tenant Preference) */}
              <div className="col-span-1 lg:col-span-2">
                <label
                  htmlFor="hero-secondary"
                  className="block text-[11px] sm:text-xs font-medium text-[#6B7280] mb-1 sm:mb-1.5 truncate"
                >
                  {searchCategory === 'buy'
                    ? t.home.configurationLabel
                    : searchCategory === 'rent'
                    ? t.home.furnishingLabel
                    : t.home.preferenceLabel}
                </label>
                <div className="relative">
                  <select
                    id="hero-secondary"
                    value={heroSecondaryFilter}
                    onChange={(e) => setHeroSecondaryFilter(e.target.value)}
                    className="w-full h-9 sm:h-11 pl-2.5 pr-7 sm:pl-3.5 sm:pr-9 rounded-lg border border-[#E5E7EB] bg-white text-xs sm:text-sm font-medium text-[#111111] appearance-none truncate focus:outline-none focus:ring-2 focus:ring-[#F26522]/30 focus:border-[#F26522] cursor-pointer"
                  >
                    {searchCategory === 'buy' && (
                      <>
                        <option value="All">{t.home.anyBhk}</option>
                        <option value="2">2 BHK</option>
                        <option value="3">3+ BHK</option>
                      </>
                    )}
                    {searchCategory === 'rent' && (
                      <>
                        <option value="All">{t.home.anyFurnishing}</option>
                        <option value="Furnished">Furnished</option>
                        <option value="Semi-Furnished">Semi-Furnished</option>
                        <option value="Unfurnished">Unfurnished</option>
                      </>
                    )}
                    {searchCategory === 'rooms_pg' && (
                      <>
                        <option value="All">{t.home.studentsAndPros}</option>
                        <option value="student">{t.home.studentFriendlyOnly}</option>
                      </>
                    )}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6B7280] absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Keyword + Submit (Always Horizontal) */}
              <div className="col-span-2 lg:col-span-3 flex flex-row items-end gap-2">
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor="hero-keyword"
                    className="block text-[11px] sm:text-xs font-medium text-[#6B7280] mb-1 sm:mb-1.5"
                  >
                    {t.home.keywordLabel}
                  </label>
                  <input
                    id="hero-keyword"
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder={t.home.keywordPlaceholder}
                    className="w-full h-9 sm:h-11 px-3 sm:px-3.5 rounded-lg border border-[#E5E7EB] bg-white text-xs sm:text-sm text-[#111111] placeholder:text-[#6B7280] focus:outline-none focus:ring-2 focus:ring-[#F26522]/30 focus:border-[#F26522]"
                  />
                </div>
                <div className="shrink-0">
                  <Button
                    type="submit"
                    variant="primary"
                    size="large"
                    className="h-9 sm:h-11 min-h-0 px-4 sm:px-5 text-xs sm:text-sm whitespace-nowrap"
                  >
                    {t.home.searchButton}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* 2. Browse by Segregated Property Categories */}
      <section className="zbp-container pt-7 sm:pt-10 lg:pt-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
          <div>
            <p className="text-xs font-semibold text-[#F26522] mb-1">
              {t.home.categoryEyebrow}
            </p>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#111111]">
              {t.home.categoryTitle}
              {selectedLocality !== 'All Anand' ? ` · ${selectedLocality}` : ''}
            </h2>
          </div>

          <div className="flex items-center justify-between sm:justify-end flex-wrap gap-2">
            {selectedLocality !== 'All Anand' && (
              <Button variant="link" onClick={() => setSelectedLocality('All Anand')}>
                {t.home.showAllLocalities}
              </Button>
            )}
            <Link
              to={activeCategoryMeta.viewAllTo}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-xs sm:text-sm font-medium text-[#111111] hover:border-[#F26522] transition-colors whitespace-nowrap"
            >
              <span>{activeCategoryMeta.viewAllLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Category Tabs (Horizontal single-row swipe on mobile, clean row on desktop) */}
        <div
          className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-3.5 sm:pb-4 md:pb-5 border-b border-[#E5E7EB] -mx-3.5 px-3.5 sm:mx-0 sm:px-0 md:flex-wrap"
          role="tablist"
          aria-label="Browse property categories"
        >
          {CATEGORY_TABS.map((tab) => {
            const isSelected = activeCategoryTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategoryTab(tab.id)}
                className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all duration-150 active:scale-[0.98] cursor-pointer ${
                  isSelected
                    ? 'bg-[#F26522] text-white border-[#F26522] shadow-xs'
                    : 'bg-white text-[#111111] border-[#E5E7EB] hover:border-[#F26522]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] sm:text-xs px-1.5 py-0.5 rounded tabular-nums transition-colors duration-150 ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F7F7F5] text-[#6B7280]'
                  }`}
                >
                  {categoryCounts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        <div key={activeCategoryTab} className="mt-5 sm:mt-6">
          {activeCategoryListings.length === 0 ? (
            <EmptyState
              title={`No ${activeCategoryMeta.label.toLowerCase()} in ${selectedLocality}`}
              description="Try switching back to All Anand Localities or exploring another property category."
              actionLabel={
                selectedLocality !== 'All Anand' ? 'Show All Anand Localities' : 'Browse All Properties'
              }
              onAction={() => {
                if (selectedLocality !== 'All Anand') {
                  setSelectedLocality('All Anand');
                } else {
                  navigate('/browse');
                }
              }}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
              {activeCategoryListings.map((prop, idx) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  animationDelayMs={Math.min(idx, 5) * 45}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Featured Verified Listings */}
      <section
        ref={featuredReveal.ref}
        data-visible={featuredReveal.isVisible ? 'true' : 'false'}
        className="zbp-container pt-9 sm:pt-12 zbp-reveal-section"
      >
        <div className="flex items-end justify-between gap-3 sm:gap-4 mb-4 sm:mb-5">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#111111]">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#6B7280]">
              {t.home.featuredSubtitle}
            </p>
          </div>
          <Link
            to="/browse"
            className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm font-semibold text-[#F26522] hover:underline"
          >
            {t.home.viewAllCount} ({approvedProperties.length})
            <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6">
          {featuredProperties.map((prop) => (
            <PropertyCard key={prop.id} property={prop} />
          ))}
        </div>
      </section>

      {/* 4. Why Choose ZERO BROKER PROPERTY */}
      <section
        ref={whyReveal.ref}
        data-visible={whyReveal.isVisible ? 'true' : 'false'}
        className="zbp-container pt-9 sm:pt-12 zbp-reveal-section"
      >
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 sm:p-6 lg:p-8">
          <div className="max-w-2xl mb-4 sm:mb-6">
            <p className="text-xs font-semibold text-[#F26522] mb-1">
              {t.home.whyEyebrow}
            </p>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#111111]">
              {t.home.whyTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {[
              {
                icon: ShieldCheck,
                title: t.home.why1Title,
                desc: t.home.why1Desc,
              },
              {
                icon: CheckCircle2,
                title: t.home.why2Title,
                desc: t.home.why2Desc,
              },
              {
                icon: Lock,
                title: t.home.why3Title,
                desc: t.home.why3Desc,
              },
              {
                icon: Users,
                title: t.home.why4Title,
                desc: t.home.why4Desc,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="group flex items-start gap-3 sm:block p-3.5 sm:p-4 lg:p-5 rounded-xl bg-[#F7F7F5] border border-[#E5E7EB] hover:border-[#F26522]/50 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200"
              >
                <div className="w-9 h-9 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] flex items-center justify-center shrink-0 sm:mb-3 transition-transform duration-200 group-hover:scale-105">
                  <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#F26522]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-sm sm:text-base font-semibold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-1 sm:mt-1.5 text-xs text-[#6B7280] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How the Platform Works */}
      <section
        ref={howReveal.ref}
        data-visible={howReveal.isVisible ? 'true' : 'false'}
        className="zbp-container pt-9 sm:pt-12 zbp-reveal-section"
      >
        <div className="mb-4 sm:mb-6">
          <p className="text-xs font-semibold text-[#F26522] mb-1">{t.home.howEyebrow}</p>
          <h2 className="font-display text-lg sm:text-2xl font-bold text-[#111111]">
            {t.home.howTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
          {[
            {
              step: '01',
              icon: Search,
              title: t.home.how1Title,
              desc: t.home.how1Desc,
            },
            {
              step: '02',
              icon: UserCheck,
              title: t.home.how2Title,
              desc: t.home.how2Desc,
            },
            {
              step: '03',
              icon: HomeIcon,
              title: t.home.how3Title,
              desc: t.home.how3Desc,
            },
          ].map((item) => (
            <div
              key={item.step}
              className="group bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 lg:p-6 flex flex-col justify-between hover:border-[#F26522]/50 hover:-translate-y-0.5 hover:shadow-xs transition-all duration-200"
            >
              <div>
                <div className="flex items-center justify-between mb-2.5 sm:mb-3">
                  <span className="font-mono text-xs font-bold text-[#F26522]">
                    {t.home.stepPrefix} {item.step}
                  </span>
                  <item.icon className="w-4 h-4 sm:w-5 sm:h-5 text-[#111111] transition-transform duration-200 group-hover:scale-110 group-hover:text-[#F26522]" />
                </div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#111111]">{item.title}</h3>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#6B7280] leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Property Owner Listing CTA & Trust Assurance */}
      <section
        ref={ctaReveal.ref}
        data-visible={ctaReveal.isVisible ? 'true' : 'false'}
        className="zbp-container pt-9 sm:pt-12 zbp-reveal-section"
      >
        <div className="bg-[#111111] text-white rounded-2xl p-5 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FFB21A] mb-2">
              <Building2 className="w-4 h-4 shrink-0" />
              <span>{t.home.ctaAudience}</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold leading-snug">
              {t.home.ctaTitle}
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#D1D5DB] leading-relaxed">
              {t.home.ctaDesc}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 sm:flex sm:flex-row sm:items-center shrink-0 w-full lg:w-auto">
            <Link
              to="/no-broker-policy"
              className="inline-flex items-center justify-center gap-1.5 h-10 sm:h-11 px-2.5 sm:px-5 rounded-lg border border-white/20 text-xs sm:text-sm font-semibold text-white hover:border-[#FFB21A] hover:text-[#FFB21A] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
            >
              {t.home.noBrokerPolicy}
            </Link>
            <Link
              to={ownerAddTarget}
              className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 h-10 sm:h-11 px-2.5 sm:px-5 rounded-lg bg-[#F26522] text-white text-xs sm:text-sm font-semibold hover:bg-[#D95316] active:scale-[0.98] transition-all duration-150 whitespace-nowrap"
            >
              <span className="sm:hidden">{t.home.listFreeShort}</span>
              <span className="hidden sm:inline">{t.home.listPropertyFree}</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-150 group-hover:translate-x-0.5 shrink-0" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
