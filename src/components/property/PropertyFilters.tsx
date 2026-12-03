import React from 'react';
import { Search } from 'lucide-react';
import { ANAND_LOCALITIES } from '../../mock';
import {
  AnandLocality,
  FurnishingType,
  ListingIntent,
  PropertyType,
  VerificationLevel,
} from '../../types/marketplace';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { Select } from '../common/Select';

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

interface PropertyFiltersProps {
  query: string;
  setQuery: (val: string) => void;
  intent: ListingIntent | 'all';
  setIntent: (val: ListingIntent | 'all') => void;
  locality: AnandLocality | 'All';
  setLocality: (val: AnandLocality | 'All') => void;
  propertyType: PropertyType | 'All';
  setPropertyType: (val: PropertyType | 'All') => void;
  minBudget: string;
  setMinBudget: (val: string) => void;
  maxBudget: string;
  setMaxBudget: (val: string) => void;
  bedrooms: string;
  setBedrooms: (val: string) => void;
  furnishing: FurnishingType | 'All';
  setFurnishing: (val: FurnishingType | 'All') => void;
  verification: VerificationLevel | 'All';
  setVerification: (val: VerificationLevel | 'All') => void;
  studentOnly: boolean;
  setStudentOnly: (val: boolean) => void;
  selectedAmenities: string[];
  toggleAmenity: (amenity: string) => void;
  onClearFilters: () => void;
}

export const PropertyFilters: React.FC<PropertyFiltersProps> = ({
  query,
  setQuery,
  intent,
  setIntent,
  locality,
  setLocality,
  propertyType,
  setPropertyType,
  minBudget,
  setMinBudget,
  maxBudget,
  setMaxBudget,
  bedrooms,
  setBedrooms,
  furnishing,
  setFurnishing,
  verification,
  setVerification,
  studentOnly,
  setStudentOnly,
  selectedAmenities,
  toggleAmenity,
  onClearFilters,
}) => {
  const { t } = useLanguage();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#111111]">{t.filters.title}</h2>
        <Button variant="link" size="small" onClick={onClearFilters}>
          {t.filters.clearAll}
        </Button>
      </div>

      <Input
        label={t.filters.searchKeyword}
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t.filters.keywordPlaceholder}
        icon={<Search className="w-4 h-4" />}
      />

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">
          {t.filters.listingIntent}
        </label>
        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              { id: 'all', label: t.filters.all },
              { id: 'rent', label: t.filters.rent },
              { id: 'buy', label: t.filters.buy },
              { id: 'room', label: t.filters.room },
              { id: 'pg', label: t.filters.pg },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIntent(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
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

      <Select
        label={t.filters.locality}
        value={locality}
        onChange={(e) => setLocality(e.target.value as AnandLocality | 'All')}
        options={[
          { value: 'All', label: t.filters.allLocalities },
          ...ANAND_LOCALITIES.map((loc) => ({ value: loc, label: loc })),
        ]}
      />

      <Select
        label={t.filters.propertyType}
        value={propertyType}
        onChange={(e) => setPropertyType(e.target.value as PropertyType | 'All')}
        options={[
          { value: 'All', label: t.filters.allPropertyTypes },
          { value: 'Apartment', label: 'Apartment' },
          { value: 'Independent House', label: 'Independent House' },
          { value: 'Single Room', label: 'Single Room' },
          { value: 'PG / Hostel', label: 'PG / Hostel' },
          { value: 'Commercial Shop', label: 'Commercial Shop' },
        ]}
      />

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-1.5">
          {t.filters.budgetRange}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="text"
            inputMode="numeric"
            value={minBudget}
            onChange={(e) => setMinBudget(e.target.value.replace(/\D/g, ''))}
            placeholder={t.filters.minPlaceholder}
            className="tabular-nums"
          />
          <Input
            type="text"
            inputMode="numeric"
            value={maxBudget}
            onChange={(e) => setMaxBudget(e.target.value.replace(/\D/g, ''))}
            placeholder={t.filters.maxPlaceholder}
            className="tabular-nums"
          />
        </div>
        {minBudget && maxBudget && Number(minBudget) > Number(maxBudget) && (
          <p className="mt-1 text-xs font-medium text-red-700">
            Min budget cannot exceed max budget.
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Select
          label={t.filters.bedrooms}
          value={bedrooms}
          onChange={(e) => setBedrooms(e.target.value)}
          options={[
            { value: 'All', label: t.filters.any },
            { value: '1', label: '1 BHK / Room' },
            { value: '2', label: '2 BHK' },
            { value: '3', label: '3+ BHK' },
          ]}
        />
        <Select
          label={t.filters.furnishing}
          value={furnishing}
          onChange={(e) => setFurnishing(e.target.value as FurnishingType | 'All')}
          options={[
            { value: 'All', label: t.filters.any },
            { value: 'Furnished', label: 'Furnished' },
            { value: 'Semi-Furnished', label: 'Semi-Furnished' },
            { value: 'Unfurnished', label: 'Unfurnished' },
          ]}
        />
      </div>

      <Select
        label={t.filters.verificationTier}
        value={verification}
        onChange={(e) => setVerification(e.target.value as VerificationLevel | 'All')}
        options={[
          { value: 'All', label: t.filters.anyTier },
          { value: 'L1', label: 'L1: ID Verified & above' },
          { value: 'L2', label: 'L2: Owner Verified & above' },
          { value: 'L3', label: 'L3: Property Verified & above' },
          { value: 'L4', label: 'L4: Physically Visited Only' },
        ]}
      />

      <label className="flex items-center gap-2.5 text-sm text-[#111111] cursor-pointer">
        <input
          type="checkbox"
          checked={studentOnly}
          onChange={(e) => setStudentOnly(e.target.checked)}
          className="w-4 h-4 accent-[#F26522] rounded"
        />
        <span>{t.filters.studentOnly}</span>
      </label>

      <div>
        <label className="block text-xs font-medium text-[#6B7280] mb-2">
          {t.filters.amenities}
        </label>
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
};
