import type { Property } from '../types/marketplace.ts';
import { formatINR } from '../utils/formatters.ts';
import { getPropertyCategoryInfo } from '../services/propertyService.ts';
import {
  PAGE_SEO_CONFIG,
  SEO_SITE_CONFIG,
  type PageSeoConfig,
  type ResolvedSeoMeta,
} from './seoConfig.ts';

export interface ResolveSeoInput {
  pathname: string;
  search?: string;
  origin?: string;
  properties?: Property[];
  property?: Property | null;
  overrides?: Partial<PageSeoConfig> & {
    jsonLd?: Record<string, unknown> | null;
  };
}

export function resolveSiteOrigin(explicitOrigin?: string): string {
  if (explicitOrigin && /^https?:\/\//i.test(explicitOrigin.trim())) {
    return explicitOrigin.trim().replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }

  const processEnv =
    typeof process !== 'undefined' && process.env ? process.env : undefined;
  const appUrl = processEnv?.APP_URL?.trim();
  if (appUrl && appUrl !== 'MY_APP_URL' && /^https?:\/\//i.test(appUrl)) {
    return appUrl.replace(/\/+$/, '');
  }

  return SEO_SITE_CONFIG.fallbackOrigin;
}

export function normalizeCanonicalPath(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0].replace(/\/{2,}/g, '/');
  if (!clean || clean === '/') return '/';
  return clean.replace(/\/+$/, '');
}

export function buildCanonicalUrl(pathname: string, origin?: string): string {
  const baseOrigin = resolveSiteOrigin(origin);
  const cleanPath = normalizeCanonicalPath(pathname);
  return `${baseOrigin}${cleanPath}`;
}

export function toAbsoluteUrl(
  pathOrUrl: string | undefined,
  origin?: string,
  fallbackPath: string = SEO_SITE_CONFIG.defaultOgImagePath
): string {
  const baseOrigin = resolveSiteOrigin(origin);
  const candidate = (pathOrUrl || '').trim();

  // Social crawlers cannot read data: or blob: URLs; fall back to public branded OG image.
  if (!candidate || candidate.startsWith('data:') || candidate.startsWith('blob:')) {
    const cleanFallback = fallbackPath.startsWith('/') ? fallbackPath : `/${fallbackPath}`;
    return `${baseOrigin}${cleanFallback}`;
  }

  if (/^https?:\/\//i.test(candidate)) {
    return candidate;
  }

  const normalizedPath = candidate.startsWith('/') ? candidate : `/${candidate}`;
  return `${baseOrigin}${normalizedPath}`;
}

function truncateDescription(text: string, maxLen = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function buildOrganizationJsonLd(origin: string): Record<string, unknown> {
  return {
    '@type': 'Organization',
    name: SEO_SITE_CONFIG.siteName,
    url: `${origin}/`,
    logo: `${origin}/brand-logo-full.svg`,
    areaServed: {
      '@type': 'City',
      name: 'Anand, Gujarat',
    },
  };
}

export function buildWebsiteJsonLd(origin: string): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    name: SEO_SITE_CONFIG.siteName,
    url: `${origin}/`,
    description: SEO_SITE_CONFIG.defaultDescription,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/browse?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function buildBreadcrumbListJsonLd(
  trail: { label: string; path?: string }[],
  origin: string
): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      ...(item.path ? { item: toAbsoluteUrl(item.path, origin) } : {}),
    })),
  };
}

export function buildPropertyJsonLd(
  property: Property,
  canonicalUrl: string,
  absoluteImage: string,
  origin: string
): Record<string, unknown> {
  const categoryInfo = getPropertyCategoryInfo(property);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationJsonLd(origin),
      buildBreadcrumbListJsonLd(
        [
          { label: 'Home', path: '/' },
          { label: categoryInfo.shortLabel, path: categoryInfo.route },
          {
            label: property.locality,
            path: `${categoryInfo.route.split('?')[0]}?locality=${encodeURIComponent(
              property.locality
            )}`,
          },
          { label: property.title, path: canonicalUrl.replace(origin, '') || '/' },
        ],
        origin
      ),
      {
        '@type': 'RealEstateListing',
        name: `${property.title} — ${property.locality}, Anand`,
        description: truncateDescription(
          `${formatINR(property.price, property.priceUnit)} · ${property.propertyType} in ${property.locality}, Anand. Direct owner listing with zero brokerage.`,
          220
        ),
        url: canonicalUrl,
        image: [absoluteImage],
        datePosted: property.createdAt,
        offers: {
          '@type': 'Offer',
          price: property.price,
          priceCurrency: 'INR',
          availability: 'https://schema.org/InStock',
        },
        address: {
          '@type': 'PostalAddress',
          streetAddress: `${property.locality}, Anand`,
          addressLocality: property.locality,
          addressRegion: 'Gujarat',
          addressCountry: 'IN',
        },
      },
    ],
  };
}

export function buildPropertySeo(
  property: Property,
  origin?: string,
  pathname?: string
): ResolvedSeoMeta {
  const baseOrigin = resolveSiteOrigin(origin);
  const targetPath =
    pathname || (property.intent === 'pg' ? `/pg/${property.id}` : `/property/${property.id}`);
  const canonicalUrl = buildCanonicalUrl(targetPath, baseOrigin);

  const formattedPrice = formatINR(property.price, property.priceUnit);
  const configSummary =
    property.bedrooms > 0
      ? `${property.bedrooms} BHK · ${property.areaSqFt} sq.ft`
      : `${property.propertyType} · ${property.areaSqFt} sq.ft`;

  const title = `${property.title} in ${property.locality}, Anand | ${SEO_SITE_CONFIG.siteName}`;
  const description = truncateDescription(
    `${formattedPrice} · ${configSummary} · ${property.furnishing}. ${property.landmark}. Direct owner listing with zero brokerage on ${SEO_SITE_CONFIG.siteName}.`
  );

  const primaryImage = property.images?.[0];
  const ogImage = toAbsoluteUrl(primaryImage, baseOrigin, SEO_SITE_CONFIG.defaultOgImagePath);
  const ogImageAlt = `${property.title} — ${property.locality}, Anand (${formattedPrice})`;

  return {
    title,
    description,
    canonicalUrl,
    robots: SEO_SITE_CONFIG.defaultRobots,
    ogTitle: title,
    ogDescription: description,
    ogImage,
    ogImageAlt,
    ogUrl: canonicalUrl,
    ogType: 'article',
    ogSiteName: SEO_SITE_CONFIG.siteName,
    ogLocale: SEO_SITE_CONFIG.locale,
    twitterCard: SEO_SITE_CONFIG.twitterCard,
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: ogImage,
    twitterImageAlt: ogImageAlt,
    jsonLd: buildPropertyJsonLd(property, canonicalUrl, ogImage, baseOrigin),
  };
}

const STATIC_BREADCRUMB_LABELS: Record<string, string> = {
  '/browse': 'Browse Properties',
  '/buy': 'Buy',
  '/rent': 'Rent',
  '/rooms': 'Rooms',
  '/pg': 'PG & Hostels',
  '/roommates': 'Roommates',
  '/list-property': 'List Property',
  '/about': 'About Us',
  '/contact': 'Contact Us',
  '/faqs': 'FAQs',
  '/how-verification-works': 'How Verification Works',
  '/no-broker-policy': 'No-Broker Policy',
  '/pricing': 'Pricing',
  '/privacy': 'Privacy Policy',
  '/terms': 'Terms & Conditions',
  '/report-property': 'Report Property',
  '/sitemap': 'Sitemap',
};

function findConfigForPath(cleanPath: string): PageSeoConfig | undefined {
  if (PAGE_SEO_CONFIG[cleanPath]) {
    return PAGE_SEO_CONFIG[cleanPath];
  }

  // Match nested role dashboard routes (/seeker/*, /owner/*, /admin/*, /agent/*)
  const prefixMatch = (['/seeker', '/owner', '/admin', '/agent'] as const).find(
    (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
  );

  if (prefixMatch) {
    return PAGE_SEO_CONFIG[prefixMatch];
  }

  return undefined;
}

export function resolveSeoForRoute({
  pathname,
  search = '',
  origin,
  properties = [],
  property,
  overrides,
}: ResolveSeoInput): ResolvedSeoMeta {
  const baseOrigin = resolveSiteOrigin(origin);
  const cleanPath = normalizeCanonicalPath(pathname);
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const localityParam = params.get('locality')?.trim() || '';
  const stayParam = params.get('stay')?.trim() || '';

  // Dynamic property detail routes: /property/:id or /pg/:id
  const detailMatch = cleanPath.match(/^\/(?:property|pg)\/([^/]+)$/);
  if (detailMatch) {
    const rawId = decodeURIComponent(detailMatch[1]);
    const matchedProperty =
      property ||
      properties.find((p) => p.id.toLowerCase() === rawId.toLowerCase()) ||
      null;

    if (matchedProperty) {
      const baseMeta = buildPropertySeo(matchedProperty, baseOrigin, cleanPath);
      if (!overrides) return baseMeta;

      const resolvedImage = overrides.image
        ? toAbsoluteUrl(overrides.image, baseOrigin, baseMeta.ogImage)
        : baseMeta.ogImage;
      const title = overrides.title?.trim() || baseMeta.title;
      const description = overrides.description?.trim() || baseMeta.description;
      const imageAlt = overrides.imageAlt?.trim() || baseMeta.ogImageAlt;

      return {
        ...baseMeta,
        title,
        description,
        robots: overrides.robots || baseMeta.robots,
        ogTitle: title,
        ogDescription: description,
        ogImage: resolvedImage,
        ogImageAlt: imageAlt,
        ogType: overrides.type || baseMeta.ogType,
        twitterTitle: title,
        twitterDescription: description,
        twitterImage: resolvedImage,
        twitterImageAlt: imageAlt,
        jsonLd: overrides.jsonLd !== undefined ? overrides.jsonLd : baseMeta.jsonLd,
      };
    }

    const canonicalUrl = buildCanonicalUrl(cleanPath, baseOrigin);
    const notFoundTitle = `Property Not Found | ${SEO_SITE_CONFIG.siteName}`;
    const notFoundDescription =
      'The requested property listing is unavailable or no longer active. Browse verified zero-brokerage properties in Anand.';
    const defaultImage = toAbsoluteUrl(SEO_SITE_CONFIG.defaultOgImagePath, baseOrigin);

    return {
      title: notFoundTitle,
      description: notFoundDescription,
      canonicalUrl,
      robots: 'noindex, nofollow',
      ogTitle: notFoundTitle,
      ogDescription: notFoundDescription,
      ogImage: defaultImage,
      ogImageAlt: SEO_SITE_CONFIG.defaultOgImageAlt,
      ogUrl: canonicalUrl,
      ogType: 'website',
      ogSiteName: SEO_SITE_CONFIG.siteName,
      ogLocale: SEO_SITE_CONFIG.locale,
      twitterCard: SEO_SITE_CONFIG.twitterCard,
      twitterTitle: notFoundTitle,
      twitterDescription: notFoundDescription,
      twitterImage: defaultImage,
      twitterImageAlt: SEO_SITE_CONFIG.defaultOgImageAlt,
      jsonLd: null,
    };
  }

  const routeConfig = findConfigForPath(cleanPath);
  let computedTitle = routeConfig?.title || SEO_SITE_CONFIG.defaultTitle;
  let computedDescription = routeConfig?.description || SEO_SITE_CONFIG.defaultDescription;

  // Dynamic locality & stay-type SEO refinement on category routes
  const isCategoryRoute = ['/browse', '/buy', '/rent', '/rooms', '/pg'].includes(cleanPath);
  if (isCategoryRoute) {
    const categoryLabel =
      cleanPath === '/buy'
        ? 'Properties for Sale'
        : cleanPath === '/rent'
        ? 'Rental Properties'
        : cleanPath === '/rooms'
        ? 'Single Rooms'
        : cleanPath === '/pg'
        ? stayParam === 'hostel'
          ? 'Student Hostels'
          : stayParam === 'pg'
          ? 'PG Accommodation'
          : 'Rooms & PG Accommodation'
        : 'Properties';

    if (localityParam) {
      computedTitle = `${categoryLabel} in ${localityParam}, Anand | ${SEO_SITE_CONFIG.siteName}`;
      computedDescription = `Explore verified ${categoryLabel.toLowerCase()} in ${localityParam}, Anand directly from owners with ₹0 brokerage.`;
    } else if (cleanPath === '/pg' && stayParam === 'hostel') {
      computedTitle = `Student Hostels in Anand | ${SEO_SITE_CONFIG.siteName}`;
      computedDescription =
        'Browse verified student hostels in Vallabh Vidyanagar and Anand directly from operators with ₹0 brokerage.';
    }
  }

  const title = overrides?.title?.trim() || computedTitle;
  const description = truncateDescription(overrides?.description?.trim() || computedDescription);
  const canonicalUrl = buildCanonicalUrl(cleanPath, baseOrigin);
  const ogImage = toAbsoluteUrl(
    overrides?.image || routeConfig?.image,
    baseOrigin,
    SEO_SITE_CONFIG.defaultOgImagePath
  );
  const ogImageAlt =
    overrides?.imageAlt?.trim() ||
    routeConfig?.imageAlt ||
    SEO_SITE_CONFIG.defaultOgImageAlt;
  const ogType = overrides?.type || routeConfig?.type || SEO_SITE_CONFIG.defaultOgType;
  const robots = overrides?.robots || routeConfig?.robots || SEO_SITE_CONFIG.defaultRobots;

  let jsonLd: Record<string, unknown> | null = null;
  if (overrides?.jsonLd !== undefined) {
    jsonLd = overrides.jsonLd;
  } else if (cleanPath === '/') {
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [buildOrganizationJsonLd(baseOrigin), buildWebsiteJsonLd(baseOrigin)],
    };
  } else if (robots !== 'noindex, nofollow' && STATIC_BREADCRUMB_LABELS[cleanPath]) {
    const baseLabel =
      cleanPath === '/pg' && stayParam === 'hostel'
        ? 'Hostels'
        : cleanPath === '/pg' && stayParam === 'pg'
        ? 'PGs'
        : STATIC_BREADCRUMB_LABELS[cleanPath];
    const trail: { label: string; path?: string }[] = [
      { label: 'Home', path: '/' },
      { label: baseLabel, path: cleanPath },
    ];
    if (isCategoryRoute && localityParam) {
      trail.push({
        label: localityParam,
        path: `${cleanPath}?locality=${encodeURIComponent(localityParam)}`,
      });
    }
    jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        buildOrganizationJsonLd(baseOrigin),
        buildBreadcrumbListJsonLd(trail, baseOrigin),
      ],
    };
  }

  return {
    title,
    description,
    canonicalUrl,
    robots,
    ogTitle: title,
    ogDescription: description,
    ogImage,
    ogImageAlt,
    ogUrl: canonicalUrl,
    ogType,
    ogSiteName: SEO_SITE_CONFIG.siteName,
    ogLocale: SEO_SITE_CONFIG.locale,
    twitterCard: SEO_SITE_CONFIG.twitterCard,
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: ogImage,
    twitterImageAlt: ogImageAlt,
    jsonLd,
  };
}
