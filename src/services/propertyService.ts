import type {
  AnandLocality,
  FurnishingType,
  ListingIntent,
  Property,
  PropertyType,
  VerificationLevel,
} from '../types/marketplace.ts';

export type PropertyCategoryBucket = 'buy' | 'rent' | 'hostel' | 'pg' | 'room';

export interface PropertyCategoryBadgeInfo {
  bucket: PropertyCategoryBucket;
  label: string;
  shortLabel: string;
  badgeClass: string;
  route: string;
}

export interface PropertyFilterParams {
  query?: string;
  intent?: ListingIntent | 'all';
  categoryBucket?: PropertyCategoryBucket | 'all';
  locality?: AnandLocality | 'All';
  propertyType?: PropertyType | 'All';
  minBudget?: string;
  maxBudget?: string;
  bedrooms?: string;
  furnishing?: FurnishingType | 'All';
  verification?: VerificationLevel | 'All';
  studentOnly?: boolean;
  selectedAmenities?: string[];
  sortBy?: 'featured' | 'price_asc' | 'price_desc' | 'verified';
}

const LEVEL_RANK: Record<VerificationLevel, number> = {
  L0: 0,
  L1: 1,
  L2: 2,
  L3: 3,
  L4: 4,
};

export function getPropertyCategoryInfo(property: Property): PropertyCategoryBadgeInfo {
  if (property.intent === 'buy') {
    return {
      bucket: 'buy',
      label: 'FOR SALE',
      shortLabel: 'Buy',
      badgeClass: 'bg-[#111111] text-white border-[#111111]',
      route: '/buy',
    };
  }
  if (property.intent === 'rent') {
    return {
      bucket: 'rent',
      label: 'FOR RENT',
      shortLabel: 'Rent',
      badgeClass: 'bg-[#F26522] text-white border-[#F26522]',
      route: '/rent',
    };
  }
  if (property.intent === 'room') {
    return {
      bucket: 'room',
      label: 'SINGLE ROOM',
      shortLabel: 'Rooms',
      badgeClass: 'bg-[#0F766E] text-white border-[#0F766E]',
      route: '/rooms',
    };
  }

  const isHostel = /\bhostel\b/i.test(`${property.title} ${property.description || ''}`);
  if (isHostel) {
    return {
      bucket: 'hostel',
      label: 'HOSTEL',
      shortLabel: 'Hostels',
      badgeClass: 'bg-[#B45309] text-white border-[#B45309]',
      route: '/pg?stay=hostel',
    };
  }

  return {
    bucket: 'pg',
    label: 'PG',
    shortLabel: 'PGs',
    badgeClass: 'bg-[#9A3412] text-white border-[#9A3412]',
    route: '/pg',
  };
}

export function sanitizePropertyForPublic(
  property: Property,
  isAuthenticated: boolean
): Property {
  if (isAuthenticated) {
    return property;
  }

  return {
    ...property,
    address: `${property.locality}, Anand, Gujarat`,
    floorInfo: 'Login to view floor & building details',
    preferredTenants: 'Login to view owner preferences',
    houseRules: [],
    description:
      'Detailed property notes, house rules, exact street address, and direct owner contact are protected for signed-in members.',
    ownerId: '',
    ownerName: '',
    ownerPhoneMasked: '',
    moderationNote: undefined,
  };
}

export const propertyService = {
  getApprovedProperties(properties: Property[]): Property[] {
    return properties.filter((p) => p.approvalStatus === 'Approved');
  },

  getPropertyById(properties: Property[], id?: string): Property | undefined {
    if (!id) return undefined;
    return properties.find((p) => p.id.toLowerCase() === id.toLowerCase());
  },

  getPropertiesByCategoryBucket(
    properties: Property[],
    bucket: PropertyCategoryBucket,
    selectedLocality: AnandLocality | 'All Anand' = 'All Anand'
  ): Property[] {
    return this.getApprovedProperties(properties).filter((p) => {
      if (selectedLocality !== 'All Anand' && p.locality !== selectedLocality) {
        return false;
      }
      return getPropertyCategoryInfo(p).bucket === bucket;
    });
  },

  getFeaturedProperties(
    properties: Property[],
    selectedLocality: AnandLocality | 'All Anand',
    limit = 6
  ): Property[] {
    return this.getApprovedProperties(properties)
      .filter((p) => (selectedLocality === 'All Anand' ? true : p.locality === selectedLocality))
      .sort((a, b) => (b.isBoosted ? 1 : 0) - (a.isBoosted ? 1 : 0) || b.viewsCount - a.viewsCount)
      .slice(0, limit);
  },

  getSimilarProperties(properties: Property[], target: Property, limit = 3): Property[] {
    return this.getApprovedProperties(properties)
      .filter(
        (p) =>
          p.id !== target.id &&
          (p.locality === target.locality || p.intent === target.intent)
      )
      .slice(0, limit);
  },

  getOwnerProperties(properties: Property[], ownerId: string): Property[] {
    return properties.filter(
      (p) => p.ownerId === ownerId || Number(p.id.replace('PROP-', '')) >= 1009
    );
  },

  filterAndSortProperties(properties: Property[], filters: PropertyFilterParams): Property[] {
    const approved = this.getApprovedProperties(properties);
    const {
      query = '',
      intent = 'all',
      categoryBucket = 'all',
      locality = 'All',
      propertyType = 'All',
      minBudget = '',
      maxBudget = '',
      bedrooms = 'All',
      furnishing = 'All',
      verification = 'All',
      studentOnly = false,
      selectedAmenities = [],
      sortBy = 'featured',
    } = filters;

    const result = approved.filter((p) => {
      if (intent !== 'all' && p.intent !== intent) return false;
      if (categoryBucket !== 'all' && getPropertyCategoryInfo(p).bucket !== categoryBucket) {
        return false;
      }
      if (locality !== 'All' && p.locality !== locality) return false;
      if (propertyType !== 'All' && p.propertyType !== propertyType) return false;
      if (minBudget && p.price < Number(minBudget)) return false;
      if (maxBudget && p.price > Number(maxBudget)) return false;
      if (bedrooms !== 'All') {
        const b = Number(bedrooms);
        if (b === 3 ? p.bedrooms < 3 : p.bedrooms !== b) return false;
      }
      if (furnishing !== 'All' && p.furnishing !== furnishing) return false;
      if (verification !== 'All' && LEVEL_RANK[p.verificationLevel] < LEVEL_RANK[verification]) {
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
        return LEVEL_RANK[b.verificationLevel] - LEVEL_RANK[a.verificationLevel];
      }
      return (b.isBoosted ? 1 : 0) - (a.isBoosted ? 1 : 0) || b.viewsCount - a.viewsCount;
    });
  },
};
