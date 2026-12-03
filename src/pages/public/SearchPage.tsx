import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookmarkPlus,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { ANAND_LOCALITIES, formatINR } from '../../data/mockData';
import { useMarketplace } from '../../context/MarketplaceContext';
import { PropertyCard } from '../../components/common/PropertyCard';
import {
  AnandLocality,
  FurnishingType,
  ListingIntent,
  PropertyType,
  VerificationLevel,
} from '../../types/marketplace';

interface SearchPageProps {
  presetIntent?: ListingIntent | 'all';
  pageTitle?: string;
  pageSubtitle?: string;
}

const AMENITY_OPTIONS = [
  'Wi-Fi Ready',
  'AC in Master Bedroom',
  'AC & Wi-Fi',
  '3 Meals Included',
  'RO Water',
  'Reserved Parking',
  'Covered Car Parking',
  'Modular Kitchen',
  'CCTV Security',
];

export const SearchPage: React.FC<SearchPageProps> = ({
  presetIntent = 'all',
  pageTitle = 'Browse Verified Properties in Anand',
  pageSubtitle = 'Zero-brokerage flats, houses, rooms, PGs, and commercial shops direct from owners.',
}) => {
  const [searchParams] = useSearchParams();
  const { properties, addSavedSearch } = useMarketplace();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [intent, setIntent] = useState<ListingIntent | 'all'>(presetIntent);
  const [locality, setLocality] = useState<AnandLocality | 'All'>(
    (searchParams.get('locality') as AnandLocality) || 'All'
  );
  const [propertyType, setPropertyType] = useState<PropertyType | 'All'>('All');
  const [minBudget, setMinBudget] = useState<string>('');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [bedrooms, setBedrooms] = useState<string>('All');
  const [furnishing, setFurnishing] = useState<FurnishingType | 'All'>('All');
  const [verification, setVerification] = useState<VerificationLevel | 'All'>('All');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [studentOnly, setStudentOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'verified'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setIntent(presetIntent);
  }, [presetIntent]);

  useEffect(() => {
    const locParam = searchParams.get('locality');
    const qParam = searchParams.get('q');
    if (locParam && ANAND_LOCALITIES.includes(locParam as AnandLocality)) {
      setLocality(locParam as AnandLocality);
    }
    if (qParam !== null) {
      setQuery(qParam);
    }
  }, [searchParams]);

  const clearFilters = () => {
    setQuery('');
    setIntent(presetIntent);
    setLocality('All');
    setPropertyType('All');
    setMinBudget('');
    setMaxBudget('');
    setBedrooms('All');
    setFurnishing('All');
    setVerification('All');
    setSelectedAmenities([]);
    setStudentOnly(false);
  };

  const toggleAmenity = (am: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am]
    );
  };

  const filtered = useMemo(() => {
    const approved = properties.filter((p) => p.approvalStatus === 'Approved');
    const levelRank: Record<VerificationLevel, number> = { L0: 0, L1: 1, L2: 2, L3: 3, L4: 4 };

    const result = approved.filter((p) => {
      if (intent !== 'all' && p.intent !== intent) return false;
      if (locality !== 'All' && p.locality !== locality) return false;
      if (propertyType !== 'All' && p.propertyType !== propertyType) return false;
      if (minBudget && p.price < Number(minBudget)) return false;
      if (maxBudget && p.price > Number(maxBudget)) return false;
      if (bedrooms !== 'All') {
        const b = Number(bedrooms);
        if (b === 3 ? p.bedrooms < 3 : p.bedrooms !== b) return false;
      }
      if (furnishing !== 'All' && p.furnishing !== furnishing) return false;
      if (verification !== 'All' && levelRank[p.verificationLevel] < levelRank[verification]) {
        return false;
      }
      if (studentOnly && !p.studentFriendly) return false;
      if (selectedAmenities.length > 0) {
        const lower = p.amenities.map((a) => a.toLowerCase());
        const hasAll = selectedAmenities.every((req) =>
          lower.some((a) => a.includes(req.toLowerCase().split(' ')[0]))
        );
        if (!hasAll) return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = `${p.title} ${p.locality} ${p.landmark} ${p.propertyType} ${p.description} ${p.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return result.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'verified') {
        return levelRank[b.verificationLevel] - levelRank[a.verificationLevel];
      }
      return (b.isBoosted ? 1 : 0) - (a.isBoosted ? 1 : 0) || b.viewsCount - a.viewsCount;
    });
  }, [
    properties,
    intent,
    locality,
    propertyType,
    minBudget,
    maxBudget,
    bedrooms,
    furnishing,
    verification,
    studentOnly,
    selectedAmenities,
    query,
    sortBy,
  ]);

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (intent !== 'all' && presetIntent === 'all') {
    activeChips.push({ label: `Category: ${intent.toUpperCase()}`, onRemove: () => setIntent('all') });
  }
  if (locality !== 'All') {
    activeChips.push({ label: `Locality: ${locality}`, onRemove: () => setLocality('All') });
  }
  if (propertyType !== 'All') {
    activeChips.push({ label: `Type: ${propertyType}`, onRemove: () => setPropertyType('All') });
  }
  if (minBudget) {
    activeChips.push({ label: `Min: ${formatINR(Number(minBudget))}`, onRemove: () => setMinBudget('') });
  }
  if (maxBudget) {
    activeChips.push({ label: `Max: ${formatINR(Number(maxBudget))}`, onRemove: () => setMaxBudget('') });
  }
  if (bedrooms !== 'All') {
    activeChips.push({ label: `${bedrooms} BHK`, onRemove: () => setBedrooms('All') });
  }
  if (furnishing !== 'All') {
    activeChips.push({ label: furnishing, onRemove: () => setFurnishing('All') });
  }
  if (verification !== 'All') {
    activeChips.push({ label: `Min ${verification} Verified`, onRemove: () => setVerification('All') });
  }
  if (studentOnly) {
    activeChips.push({ label: 'Student Friendly', onRemove: () => setStudentOnly(false) });
  }
  selectedAmenities.forEach((am) =>
    activeChips.push({ label: am, onRemove: () => toggleAmenity(am) })
  );

  const handleSaveSearch = () => {
    const labelParts = [
      intent === 'all' ? 'All Properties' : intent.toUpperCase(),
      locality === 'All' ? 'Anand' : locality,
      maxBudget ? `≤ ${formatINR(Number(maxBudget))}` : '',
    ].filter(Boolean);
    addSavedSearch({
      label: labelParts.join(' · '),
      intent,
      locality,
      maxBudget: maxBudget ? Number(maxBudget) : undefined,
    });
  };

  const filterSidebar = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#111111]">Filters</h2>
        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-semibold text-[#F26522] hover:underline"
        >
          Clear all
        </button>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Search Keyword</label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mota Bazaar, BVM, PROP-1001..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111111]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Listing Intent</label>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'rent', label: 'Rent' },
              { id: 'buy', label: 'Buy' },
              { id: 'room', label: 'Room' },
              { id: 'pg', label: 'PG' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIntent(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                intent === item.id
                  ? 'bg-[#F26522] text-white border-[#F26522]'
                  : 'bg-white text-[#6B7280] border-[#E5E7EB] hover:border-[#F26522]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Locality (Anand)</label>
        <select
          value={locality}
          onChange={(e) => setLocality(e.target.value as AnandLocality | 'All')}
          className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111111]"
        >
          <option value="All">All Anand Localities</option>
          {ANAND_LOCALITIES.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Property Type</label>
        <select
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value as PropertyType | 'All')}
          className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111111]"
        >
          <option value="All">All Property Types</option>
          <option value="Apartment">Apartment</option>
          <option value="Independent House">Independent House</option>
          <option value="Single Room">Single Room</option>
          <option value="PG / Hostel">PG / Hostel</option>
          <option value="Commercial Shop">Commercial Shop</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Budget Range (₹)</label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value)}
            placeholder="Min ₹"
            className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm tabular-nums"
          />
          <input
            type="number"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value)}
            placeholder="Max ₹"
            className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm tabular-nums"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Bedrooms</label>
          <select
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value)}
            className="w-full h-10 px-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm"
          >
            <option value="All">Any</option>
            <option value="1">1 BHK / Room</option>
            <option value="2">2 BHK</option>
            <option value="3">3+ BHK</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#6B7280] mb-1.5">Furnishing</label>
          <select
            value={furnishing}
            onChange={(e) => setFurnishing(e.target.value as FurnishingType | 'All')}
            className="w-full h-10 px-2.5 rounded-lg border border-[#E5E7EB] bg-white text-sm"
          >
            <option value="All">Any</option>
            <option value="Furnished">Furnished</option>
            <option value="Semi-Furnished">Semi-Furnished</option>
            <option value="Unfurnished">Unfurnished</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">
          Minimum Verification Level
        </label>
        <select
          value={verification}
          onChange={(e) => setVerification(e.target.value as VerificationLevel | 'All')}
          className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
        >
          <option value="All">Any Verification Tier</option>
          <option value="L1">L1: ID Verified & above</option>
          <option value="L2">L2: Owner Verified & above</option>
          <option value="L3">L3: Property Verified & above</option>
          <option value="L4">L4: Physically Visited Only</option>
        </select>
      </div>

      <label className="flex items-center gap-2.5 text-sm text-[#111111] cursor-pointer">
        <input
          type="checkbox"
          checked={studentOnly}
          onChange={(e) => setStudentOnly(e.target.checked)}
          className="w-4 h-4 accent-[#F26522] rounded"
        />
        <span>Student-friendly listings only</span>
      </label>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-2">Amenities</label>
        <div className="space-y-1.5">
          {AMENITY_OPTIONS.map((am) => (
            <label key={am} className="flex items-center gap-2 text-xs text-[#111111] cursor-pointer">
              <input
                type="checkbox"
                checked={selectedAmenities.includes(am)}
                onChange={() => toggleAmenity(am)}
                className="w-3.5 h-3.5 accent-[#F26522] rounded"
              />
              <span>{am}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="pb-6 border-b border-[#E5E7EB] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#F26522]">
            ZERO BROKER PROPERTY · Direct Owner Discovery
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
            {pageTitle}
          </h1>
          <p className="mt-1 text-sm text-[#6B7280]">{pageSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>

          <button
            type="button"
            onClick={handleSaveSearch}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#111111] hover:border-[#F26522]"
          >
            <BookmarkPlus className="w-4 h-4 text-[#F26522]" />
            Save Search
          </button>

          <select
            aria-label="Sort listings"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="verified">Highest Verification</option>
          </select>

          <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-md ${
                viewMode === 'grid' ? 'bg-[#F26522] text-white' : 'text-[#6B7280]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 rounded-md ${
                viewMode === 'list' ? 'bg-[#F26522] text-white' : 'text-[#6B7280]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E5E7EB] rounded-xl p-5 sticky top-20">
          {filterSidebar}
        </aside>

        {mobileFiltersOpen && (
          <div className="lg:hidden bg-white border border-[#E5E7EB] rounded-xl p-5">
            {filterSidebar}
          </div>
        )}

        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <p className="text-sm font-semibold text-[#111111] tabular-nums">
              Showing {filtered.length} verified {filtered.length === 1 ? 'property' : 'properties'}
            </p>
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FFF3EC] border border-[#FBD5BF] text-[#C2410C] text-xs font-medium hover:bg-[#FFE4D6]"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-12 text-center">
              <h3 className="font-display text-lg font-semibold text-[#111111]">
                No properties match your selected filters
              </h3>
              <p className="mt-2 text-sm text-[#6B7280] max-w-md mx-auto">
                Try broadening your budget range or selecting All Anand Localities to view available owner-direct listings.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316]"
              >
                Reset All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((prop) => (
                <PropertyCard key={prop.id} property={prop} layout="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((prop) => (
                <PropertyCard key={prop.id} property={prop} layout="list" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
