export type OgType = 'website' | 'article';

export type TwitterCardType = 'summary' | 'summary_large_image';

export interface PageSeoConfig {
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
  type?: OgType;
  robots?: string;
  keywords?: string;
}

export interface SiteSeoConfig {
  siteName: string;
  defaultTitle: string;
  defaultDescription: string;
  defaultOgImagePath: string;
  defaultOgImageAlt: string;
  defaultOgType: OgType;
  locale: string;
  twitterCard: TwitterCardType;
  defaultRobots: string;
  fallbackOrigin: string;
}

export interface ResolvedSeoMeta {
  title: string;
  description: string;
  canonicalUrl: string;
  robots: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageAlt: string;
  ogUrl: string;
  ogType: OgType;
  ogSiteName: string;
  ogLocale: string;
  twitterCard: TwitterCardType;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  twitterImageAlt: string;
  jsonLd?: Record<string, unknown> | null;
}

export const SEO_SITE_CONFIG: SiteSeoConfig = {
  siteName: 'ZERO BROKER PROPERTY',
  defaultTitle: 'ZERO BROKER PROPERTY — Buy, Sell & Rent Direct from Owners',
  defaultDescription:
    'Buy, sell, or rent verified flats, independent houses, single rooms, PGs, and find roommates directly from owners in Anand with zero brokerage.',
  defaultOgImagePath: '/og-default.jpg',
  defaultOgImageAlt: 'ZERO BROKER PROPERTY — Buy, Sell & Rent Direct Owner Properties',
  defaultOgType: 'website',
  locale: 'en_IN',
  twitterCard: 'summary_large_image',
  defaultRobots: 'index, follow',
  fallbackOrigin: 'https://ais-pre-b2z4oxr3yblvb5orlms6l6-573889163227.asia-northeast1.run.app',
};

/**
 * Centralized per-route SEO & Open Graph configuration.
 * Individual pages can define their own `image` path (root-relative or absolute HTTPS URL),
 * which automatically resolves to an absolute public URL at runtime and during SSR/prerender.
 */
export const PAGE_SEO_CONFIG: Record<string, PageSeoConfig> = {
  '/': {
    title: 'ZERO BROKER PROPERTY — Buy, Sell & Rent Properties with Zero Brokerage',
    description:
      'Discover verified flats, houses, rooms, PGs, and compatible roommates in Anand & Vallabh Vidyanagar directly from owners with ₹0 brokerage.',
    image: '/og-default.jpg',
    imageAlt: 'ZERO BROKER PROPERTY — Direct Owner Real Estate Marketplace in Anand',
    type: 'website',
  },
  '/browse': {
    title: 'Explore Properties Without Brokerage | ZERO BROKER PROPERTY',
    description:
      'Browse verified flats, independent houses, student rooms, PGs, and retail shops in Anand directly from owners with zero commission.',
    image: '/src/assets/images/hero_anand_residence_1796040280142.jpg',
    imageAlt: 'Verified zero-brokerage residential properties in Anand',
    type: 'website',
  },
  '/buy': {
    title: 'Find Properties for Sale in Anand | ZERO BROKER PROPERTY',
    description:
      'Buy verified 2 BHK & 3 BHK apartments and independent houses in Anand directly from homeowners with zero buyer brokerage.',
    image: '/src/assets/images/prop_3bhk_family_1796040280551.jpg',
    imageAlt: 'Homes and flats for sale in Anand with zero brokerage',
    type: 'website',
  },
  '/rent': {
    title: 'Find Rental Properties in Anand | ZERO BROKER PROPERTY',
    description:
      'Rent furnished and semi-furnished flats, family houses, and shops across Vallabh Vidyanagar, Bakrol, and Anand directly from landlords.',
    image: '/src/assets/images/prop_2bhk_furnished_1796040280026.jpg',
    imageAlt: 'Verified rental homes and apartments in Anand',
    type: 'website',
  },
  '/rooms': {
    title: 'Find Single Rooms & Accommodation in Anand | ZERO BROKER PROPERTY',
    description:
      'Explore private single rooms for BVM, SPU, and ADIT students and working professionals in Anand with transparent deposits and zero brokerage.',
    image: '/src/assets/images/prop_single_room_1796040281545.jpg',
    imageAlt: 'Single rooms near Vallabh Vidyanagar and Anand campuses',
    type: 'website',
  },
  '/pg': {
    title: 'Find Rooms & PG Accommodation in Anand | ZERO BROKER PROPERTY',
    description:
      'Compare verified boys and girls PG hostels in Anand and Karamsad with live bed availability, meal plans, and direct owner contact.',
    image: '/src/assets/images/prop_pg_sharing_1796040281730.jpg',
    imageAlt: 'Verified PG hostels and shared student accommodation in Anand',
    type: 'website',
  },
  '/roommates': {
    title: 'Find Your Ideal Roommate in Anand | ZERO BROKER PROPERTY',
    description:
      'Connect privately with verified students and young professionals in Vallabh Vidyanagar, Bakrol, and Karamsad to share a flat or room.',
    image: '/og-default.jpg',
    imageAlt: 'Roommate matching community in Anand, Gujarat',
    type: 'website',
  },
  '/list-property': {
    title: 'Sell or Rent Your Property with Zero Brokerage | ZERO BROKER PROPERTY',
    description:
      'List your flat, house, single room, PG, or shop in Anand directly to verified buyers and tenants without paying broker commissions.',
    image: '/og-default.jpg',
    imageAlt: 'List your property directly with owners on ZERO BROKER PROPERTY',
    type: 'website',
  },
  '/how-verification-works': {
    title: 'How L0–L4 Property Verification Works | ZERO BROKER PROPERTY',
    description:
      'Learn how ZERO BROKER PROPERTY screens owner documents, walkthrough videos, and field agent visits across L0–L4 trust tiers.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/no-broker-policy': {
    title: 'Strictly No-Broker Policy | ZERO BROKER PROPERTY',
    description:
      'Our commitment to 100% broker-free real estate discovery in Anand with zero commission and masked contact protection.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/pricing': {
    title: 'Zero Brokerage & Transparent Pricing | ZERO BROKER PROPERTY',
    description:
      'Property seekers pay ₹0 brokerage. Homeowners can list properties free and optionally choose transparent visibility plans.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/about': {
    title: 'About ZERO BROKER PROPERTY — Anand Real Estate Marketplace',
    description:
      'Learn how ZERO BROKER PROPERTY connects homeowners, families, and students in Anand and Vallabh Vidyanagar without middlemen.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/contact': {
    title: 'Contact Support Desk | ZERO BROKER PROPERTY',
    description:
      'Get in touch with the ZERO BROKER PROPERTY support team in Anand for listing verification, PG onboarding, or policy help.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/faqs': {
    title: 'Frequently Asked Questions | ZERO BROKER PROPERTY',
    description:
      'Answers to common questions about zero brokerage, owner verification tiers, PG bookings, and roommate matching in Anand.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/privacy': {
    title: 'Privacy Policy | ZERO BROKER PROPERTY',
    description:
      'Read how ZERO BROKER PROPERTY protects contact details with masked numbers and handles user account data.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/terms': {
    title: 'Terms and Conditions | ZERO BROKER PROPERTY',
    description:
      'Review platform eligibility, direct owner rules, and usage terms for ZERO BROKER PROPERTY.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/report-property': {
    title: 'Report a Suspected Broker or Listing | ZERO BROKER PROPERTY',
    description:
      'Flag suspected broker numbers, misleading pricing, or unavailable properties directly to our moderation team.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/sitemap': {
    title: 'Sitemap — Public Pages & Verified Listings | ZERO BROKER PROPERTY',
    description:
      'Browse every public page, property category, and live verified listing across Anand & Vallabh Vidyanagar on ZERO BROKER PROPERTY.',
    image: '/og-default.jpg',
    type: 'website',
  },
  '/login': {
    title: 'Sign In | ZERO BROKER PROPERTY',
    description:
      'Sign in to your ZERO BROKER PROPERTY Seeker, Owner, Admin, or Field Agent portal.',
    image: '/og-default.jpg',
    robots: 'noindex, nofollow',
    type: 'website',
  },
  '/register': {
    title: 'Create Account | ZERO BROKER PROPERTY',
    description:
      'Register as a Property Seeker or Direct Property Owner on ZERO BROKER PROPERTY with email OTP verification.',
    image: '/og-default.jpg',
    robots: 'noindex, nofollow',
    type: 'website',
  },
  '/access-denied': {
    title: 'Access Denied | ZERO BROKER PROPERTY',
    description: 'You do not have permission to view this role-restricted portal route.',
    image: '/og-default.jpg',
    robots: 'noindex, nofollow',
    type: 'website',
  },
  '/seeker': {
    title: 'Your Property Search Dashboard | ZERO BROKER PROPERTY',
    description: 'Manage your shortlisted properties, direct owner enquiries, scheduled visits, and roommate matches.',
    image: '/og-default.jpg',
    robots: 'noindex, nofollow',
    type: 'website',
  },
  '/owner': {
    title: 'Manage Your Properties | ZERO BROKER PROPERTY',
    description: 'Manage property listings, PG bed counts, direct seeker leads, and scheduled visits.',
    image: '/og-default.jpg',
    robots: 'noindex, nofollow',
    type: 'website',
  },
  '/admin': {
    title: 'Administration Dashboard | ZERO BROKER PROPERTY',
    description: 'Moderate property listings, verify documents, manage users, and resolve reports.',
    image: '/og-default.jpg',
    robots: 'noindex, nofollow',
    type: 'website',
  },
  '/agent': {
    title: 'Your Field Operations Dashboard | ZERO BROKER PROPERTY',
    description: 'Manage assigned L4 physical property verification visits and site checklists.',
    image: '/og-default.jpg',
    robots: 'noindex, nofollow',
    type: 'website',
  },
};
