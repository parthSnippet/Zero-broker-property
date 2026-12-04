import React, { useState } from 'react';
import { BookmarkPlus, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { useLanguage } from '../context/LanguageContext';
import { usePropertySearch } from '../hooks/usePropertySearch';
import { PropertyCard } from '../components/property/PropertyCard';
import { PropertyFilters } from '../components/property/PropertyFilters';
import { Breadcrumbs, type BreadcrumbItem } from '../components/common/Breadcrumbs';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { PageHeading } from '../components/common/PageHeading';
import { ListingIntent } from '../types/marketplace';
import { formatINR } from '../utils/formatters';

export interface BrowsePropertiesProps {
  presetIntent?: ListingIntent | 'all';
  pageTitle?: string;
  pageSubtitle?: string;
}

export const BrowseProperties: React.FC<BrowsePropertiesProps> = ({
  presetIntent = 'all',
  pageTitle,
  pageSubtitle,
}) => {
  const { properties, addSavedSearch } = useMarketplace();
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const effectiveTitle = pageTitle || t.browse.defaultTitle;
  const effectiveSubtitle = pageSubtitle || t.browse.defaultSubtitle;

  const search = usePropertySearch(properties, presetIntent);

  const handleSaveSearch = () => {
    const labelParts = [
      search.intent === 'all' ? 'All Properties' : search.intent.toUpperCase(),
      search.locality === 'All' ? 'Anand' : search.locality,
      search.maxBudget ? `≤ ${formatINR(Number(search.maxBudget))}` : '',
    ].filter(Boolean);
    addSavedSearch({
      label: labelParts.join(' · '),
      intent: search.intent,
      locality: search.locality,
      maxBudget: search.maxBudget ? Number(search.maxBudget) : undefined,
    });
  };

  const filterPanel = (
    <PropertyFilters
      query={search.query}
      setQuery={search.setQuery}
      intent={search.intent}
      setIntent={search.setIntent}
      locality={search.locality}
      setLocality={search.setLocality}
      propertyType={search.propertyType}
      setPropertyType={search.setPropertyType}
      minBudget={search.minBudget}
      setMinBudget={search.setMinBudget}
      maxBudget={search.maxBudget}
      setMaxBudget={search.setMaxBudget}
      bedrooms={search.bedrooms}
      setBedrooms={search.setBedrooms}
      furnishing={search.furnishing}
      setFurnishing={search.setFurnishing}
      verification={search.verification}
      setVerification={search.setVerification}
      studentOnly={search.studentOnly}
      setStudentOnly={search.setStudentOnly}
      selectedAmenities={search.selectedAmenities}
      toggleAmenity={search.toggleAmenity}
      onClearFilters={search.clearFilters}
    />
  );

  const breadcrumbItems: BreadcrumbItem[] = (() => {
    const baseCategory =
      search.categoryBucket === 'hostel'
        ? { label: t.home.tabHostels, to: '/pg?stay=hostel' }
        : search.categoryBucket === 'pg'
        ? { label: t.home.tabPgs, to: '/pg?stay=pg' }
        : presetIntent === 'buy'
        ? { label: t.nav.buy, to: '/buy' }
        : presetIntent === 'rent'
        ? { label: t.nav.rent, to: '/rent' }
        : presetIntent === 'room'
        ? { label: t.home.tabRooms, to: '/rooms' }
        : presetIntent === 'pg'
        ? { label: t.nav.roomsPg, to: '/pg' }
        : { label: t.nav.browse, to: '/browse' };

    const items: BreadcrumbItem[] = [{ label: t.breadcrumbs.home, to: '/' }];
    if (search.locality !== 'All') {
      items.push(baseCategory);
      items.push({ label: search.locality });
    } else {
      items.push({ label: baseCategory.label });
    }
    return items;
  })();

  const resolvedPageTitle =
    search.categoryBucket === 'hostel'
      ? `${t.home.tabHostels}${search.locality !== 'All' ? ` · ${search.locality}` : ''}`
      : search.locality !== 'All'
      ? `${effectiveTitle.replace(/ in Anand$/i, '')} · ${search.locality}, Anand`
      : effectiveTitle;

  return (
    <div className="zbp-container py-5 sm:py-8">
      <Breadcrumbs items={breadcrumbItems} />

      <div className="pb-5 sm:pb-6 border-b border-[#E5E7EB] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <PageHeading
          eyebrow={t.browse.eyebrow}
          title={resolvedPageTitle}
          subtitle={effectiveSubtitle}
          size="lg"
        />

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full md:w-auto">
          <Button
            variant="outline"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            icon={<SlidersHorizontal className="w-4 h-4" />}
            className="lg:hidden"
          >
            {t.browse.filtersButton}
          </Button>

          <Button
            variant="outline"
            onClick={handleSaveSearch}
            icon={<BookmarkPlus className="w-4 h-4 text-[#F26522]" />}
          >
            {t.browse.saveSearch}
          </Button>

          <select
            aria-label="Sort listings"
            value={search.sortBy}
            onChange={(e) => search.setSortBy(e.target.value as typeof search.sortBy)}
            className="h-10 px-3 rounded-lg border border-[#E5E7EB] bg-white text-sm text-[#111111] flex-1 min-w-[140px] sm:flex-initial"
          >
            <option value="featured">{t.browse.sortFeatured}</option>
            <option value="price_asc">{t.browse.sortPriceAsc}</option>
            <option value="price_desc">{t.browse.sortPriceDesc}</option>
            <option value="verified">{t.browse.sortVerified}</option>
          </select>

          <div className="inline-flex rounded-lg border border-[#E5E7EB] bg-white p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 rounded-md transition-colors duration-150 cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#F26522] text-white' : 'text-[#6B7280] hover:text-[#111111]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 rounded-md transition-colors duration-150 cursor-pointer ${
                viewMode === 'list' ? 'bg-[#F26522] text-white' : 'text-[#6B7280] hover:text-[#111111]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 sm:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E5E7EB] rounded-xl p-5 sticky top-20">
          {filterPanel}
        </aside>

        {mobileFiltersOpen && (
          <div className="lg:hidden bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-5 animate-zbp-drawer-in">
            {filterPanel}
          </div>
        )}

        <div className="lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className="text-sm font-semibold text-[#111111] tabular-nums">
              {t.browse.showingPrefix} {search.filtered.length}{' '}
              {search.filtered.length === 1
                ? t.browse.propertySingular
                : t.browse.propertyPlural}
            </h2>
            {search.activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {search.activeChips.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.onRemove}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#FFF3EC] border border-[#FBD5BF] text-[#C2410C] text-xs font-medium hover:bg-[#FFE4D6] active:scale-95 transition-all duration-150 cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {search.filtered.length === 0 ? (
            <EmptyState
              title={t.browse.emptyTitle}
              description={t.browse.emptyDesc}
              actionLabel={t.browse.resetFilters}
              onAction={search.clearFilters}
            />
          ) : viewMode === 'grid' ? (
            <div key="grid" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {search.filtered.map((prop, idx) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  layout="grid"
                  animationDelayMs={Math.min(idx, 6) * 40}
                />
              ))}
            </div>
          ) : (
            <div key="list" className="space-y-4">
              {search.filtered.map((prop, idx) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  layout="list"
                  animationDelayMs={Math.min(idx, 6) * 40}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
