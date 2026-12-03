import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ANAND_LOCALITIES } from '../mock';
import { propertyService, type PropertyCategoryBucket } from '../services/propertyService';
import {
  AnandLocality,
  FurnishingType,
  ListingIntent,
  Property,
  PropertyType,
  VerificationLevel,
} from '../types/marketplace';
import { formatINR } from '../utils/formatters';

const VALID_PROPERTY_TYPES: PropertyType[] = [
  'Apartment',
  'Independent House',
  'Single Room',
  'PG / Hostel',
  'Commercial Shop',
];

const VALID_FURNISHING: FurnishingType[] = ['Furnished', 'Semi-Furnished', 'Unfurnished'];

export function usePropertySearch(
  properties: Property[],
  presetIntent: ListingIntent | 'all' = 'all'
) {
  const [searchParams] = useSearchParams();

  const initialStay = searchParams.get('stay');
  const [categoryBucket, setCategoryBucket] = useState<PropertyCategoryBucket | 'all'>(
    initialStay === 'hostel' || initialStay === 'pg' ? initialStay : 'all'
  );
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [intent, setIntent] = useState<ListingIntent | 'all'>(presetIntent);
  const [locality, setLocality] = useState<AnandLocality | 'All'>(() => {
    const loc = searchParams.get('locality');
    return loc && ANAND_LOCALITIES.includes(loc as AnandLocality)
      ? (loc as AnandLocality)
      : 'All';
  });
  const [propertyType, setPropertyType] = useState<PropertyType | 'All'>(() => {
    const t = searchParams.get('type');
    return t && VALID_PROPERTY_TYPES.includes(t as PropertyType) ? (t as PropertyType) : 'All';
  });
  const [minBudget, setMinBudget] = useState<string>(searchParams.get('minBudget') || '');
  const [maxBudget, setMaxBudget] = useState<string>(searchParams.get('maxBudget') || '');
  const [bedrooms, setBedrooms] = useState<string>(searchParams.get('bedrooms') || 'All');
  const [furnishing, setFurnishing] = useState<FurnishingType | 'All'>(() => {
    const f = searchParams.get('furnishing');
    return f && VALID_FURNISHING.includes(f as FurnishingType) ? (f as FurnishingType) : 'All';
  });
  const [verification, setVerification] = useState<VerificationLevel | 'All'>('All');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [studentOnly, setStudentOnly] = useState(searchParams.get('studentOnly') === '1');
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'verified'>(
    'featured'
  );

  useEffect(() => {
    setIntent(presetIntent);
  }, [presetIntent]);

  useEffect(() => {
    const locParam = searchParams.get('locality');
    const qParam = searchParams.get('q');
    const typeParam = searchParams.get('type');
    const minParam = searchParams.get('minBudget');
    const maxParam = searchParams.get('maxBudget');
    const bedroomsParam = searchParams.get('bedrooms');
    const furnishingParam = searchParams.get('furnishing');
    const studentParam = searchParams.get('studentOnly');
    const stayParam = searchParams.get('stay');

    if (locParam && ANAND_LOCALITIES.includes(locParam as AnandLocality)) {
      setLocality(locParam as AnandLocality);
    } else if (locParam === null) {
      setLocality('All');
    }

    if (qParam !== null) {
      setQuery(qParam);
    }
    if (typeParam && VALID_PROPERTY_TYPES.includes(typeParam as PropertyType)) {
      setPropertyType(typeParam as PropertyType);
    } else if (typeParam === null) {
      setPropertyType('All');
    }
    if (minParam !== null) setMinBudget(minParam.replace(/\D/g, ''));
    if (maxParam !== null) setMaxBudget(maxParam.replace(/\D/g, ''));
    if (bedroomsParam !== null) setBedrooms(bedroomsParam || 'All');
    if (furnishingParam && VALID_FURNISHING.includes(furnishingParam as FurnishingType)) {
      setFurnishing(furnishingParam as FurnishingType);
    }
    if (studentParam !== null) {
      setStudentOnly(studentParam === '1');
    }
    if (stayParam === 'hostel' || stayParam === 'pg') {
      setCategoryBucket(stayParam);
    } else {
      setCategoryBucket('all');
    }
  }, [searchParams]);

  const clearFilters = () => {
    setQuery('');
    setIntent(presetIntent);
    setCategoryBucket('all');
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

  const filtered = useMemo(
    () =>
      propertyService.filterAndSortProperties(properties, {
        query,
        intent,
        categoryBucket,
        locality,
        propertyType,
        minBudget,
        maxBudget,
        bedrooms,
        furnishing,
        verification,
        studentOnly,
        selectedAmenities,
        sortBy,
      }),
    [
      properties,
      query,
      intent,
      categoryBucket,
      locality,
      propertyType,
      minBudget,
      maxBudget,
      bedrooms,
      furnishing,
      verification,
      studentOnly,
      selectedAmenities,
      sortBy,
    ]
  );

  const activeChips: { label: string; onRemove: () => void }[] = [];
  if (intent !== 'all' && presetIntent === 'all') {
    activeChips.push({
      label: `Category: ${intent.toUpperCase()}`,
      onRemove: () => setIntent('all'),
    });
  }
  if (categoryBucket !== 'all') {
    activeChips.push({
      label: categoryBucket === 'hostel' ? 'Hostels Only' : 'PGs Only',
      onRemove: () => setCategoryBucket('all'),
    });
  }
  if (locality !== 'All') {
    activeChips.push({ label: `Locality: ${locality}`, onRemove: () => setLocality('All') });
  }
  if (propertyType !== 'All') {
    activeChips.push({ label: `Type: ${propertyType}`, onRemove: () => setPropertyType('All') });
  }
  if (minBudget) {
    activeChips.push({
      label: `Min: ${formatINR(Number(minBudget))}`,
      onRemove: () => setMinBudget(''),
    });
  }
  if (maxBudget) {
    activeChips.push({
      label: `Max: ${formatINR(Number(maxBudget))}`,
      onRemove: () => setMaxBudget(''),
    });
  }
  if (bedrooms !== 'All') {
    activeChips.push({ label: `${bedrooms} BHK`, onRemove: () => setBedrooms('All') });
  }
  if (furnishing !== 'All') {
    activeChips.push({ label: furnishing, onRemove: () => setFurnishing('All') });
  }
  if (verification !== 'All') {
    activeChips.push({
      label: `Min ${verification} Verified`,
      onRemove: () => setVerification('All'),
    });
  }
  if (studentOnly) {
    activeChips.push({ label: 'Student Friendly', onRemove: () => setStudentOnly(false) });
  }
  selectedAmenities.forEach((am) =>
    activeChips.push({ label: am, onRemove: () => toggleAmenity(am) })
  );

  return {
    query,
    setQuery,
    intent,
    setIntent,
    categoryBucket,
    setCategoryBucket,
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
    selectedAmenities,
    toggleAmenity,
    studentOnly,
    setStudentOnly,
    sortBy,
    setSortBy,
    clearFilters,
    filtered,
    activeChips,
  };
}
