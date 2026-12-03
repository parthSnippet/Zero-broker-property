import type { Property } from '../types/marketplace.ts';
import {
  buildCanonicalUrl,
  resolveSiteOrigin,
  toAbsoluteUrl,
} from './resolveSeo.ts';
import { PAGE_SEO_CONFIG } from './seoConfig.ts';

export type SitemapSection =
  | 'Marketplace'
  | 'Information & Trust'
  | 'Properties & PGs'
  | 'Custom Routes';

export interface SitemapEntry {
  loc: string;
  path: string;
  title: string;
  section: SitemapSection;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
  imageUrl?: string;
  imageTitle?: string;
}

export interface DynamicSitemapRoute {
  path: string;
  title: string;
  lastmod?: string;
  changefreq?: 'daily' | 'weekly' | 'monthly';
  priority?: string;
  imagePath?: string;
}

export interface BuildSitemapInput {
  origin?: string;
  properties?: Property[];
  extraRoutes?: DynamicSitemapRoute[];
  todayIso?: string;
}

const MARKETPLACE_PATHS = new Set([
  '/',
  '/browse',
  '/buy',
  '/rent',
  '/rooms',
  '/pg',
  '/roommates',
  '/list-property',
]);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeIsoDate(candidate: string | undefined, fallback: string): string {
  if (candidate && /^\d{4}-\d{2}-\d{2}$/.test(candidate.trim())) {
    return candidate.trim();
  }
  return fallback;
}

function getPriorityForStaticPath(routePath: string): {
  priority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  section: SitemapSection;
} {
  if (routePath === '/') {
    return { priority: '1.0', changefreq: 'daily', section: 'Marketplace' };
  }
  if (MARKETPLACE_PATHS.has(routePath)) {
    return { priority: '0.9', changefreq: 'daily', section: 'Marketplace' };
  }
  return { priority: '0.6', changefreq: 'monthly', section: 'Information & Trust' };
}

/**
 * Generates a deduplicated list of indexable sitemap entries from:
 * 1) Centralized public routes in PAGE_SEO_CONFIG (auto-excludes noindex routes)
 * 2) Approved live properties & PGs (/property/:id and /pg/:id)
 * 3) Any dynamically registered custom public routes
 */
export function buildSitemapEntries({
  origin,
  properties = [],
  extraRoutes = [],
  todayIso,
}: BuildSitemapInput): SitemapEntry[] {
  const baseOrigin = resolveSiteOrigin(origin);
  const fallbackDate = todayIso || new Date().toISOString().slice(0, 10);
  const seenLocs = new Set<string>();
  const entries: SitemapEntry[] = [];

  const pushUnique = (entry: SitemapEntry) => {
    if (seenLocs.has(entry.loc)) return;
    seenLocs.add(entry.loc);
    entries.push(entry);
  };

  // 1. Centralized public routes (automatically skips auth/dashboard noindex routes)
  for (const [routePath, config] of Object.entries(PAGE_SEO_CONFIG)) {
    if (config.robots && config.robots.toLowerCase().includes('noindex')) {
      continue;
    }

    const meta = getPriorityForStaticPath(routePath);
    const loc = buildCanonicalUrl(routePath, baseOrigin);

    pushUnique({
      loc,
      path: routePath,
      title: config.title.replace(/\s*\|\s*ZERO BROKER PROPERTY$/i, ''),
      section: meta.section,
      lastmod: fallbackDate,
      changefreq: meta.changefreq,
      priority: meta.priority,
      imageUrl: config.image ? toAbsoluteUrl(config.image, baseOrigin) : undefined,
      imageTitle: config.imageAlt || config.title,
    });
  }

  // 2. Dynamic approved properties & PGs
  for (const prop of properties) {
    if (prop.approvalStatus !== 'Approved') continue;

    const routePath = prop.intent === 'pg' ? `/pg/${prop.id}` : `/property/${prop.id}`;
    const loc = buildCanonicalUrl(routePath, baseOrigin);

    pushUnique({
      loc,
      path: routePath,
      title: `${prop.title} — ${prop.locality}, Anand`,
      section: 'Properties & PGs',
      lastmod: normalizeIsoDate(prop.createdAt, fallbackDate),
      changefreq: 'daily',
      priority: '0.8',
      imageUrl: toAbsoluteUrl(prop.images?.[0], baseOrigin),
      imageTitle: `${prop.title} (${prop.locality}, Anand)`,
    });
  }

  // 3. Any extra dynamic routes added at runtime
  for (const extra of extraRoutes) {
    const cleanPath = extra.path.startsWith('/') ? extra.path : `/${extra.path}`;
    const loc = buildCanonicalUrl(cleanPath, baseOrigin);
    pushUnique({
      loc,
      path: cleanPath,
      title: extra.title,
      section: 'Custom Routes',
      lastmod: normalizeIsoDate(extra.lastmod, fallbackDate),
      changefreq: extra.changefreq || 'weekly',
      priority: extra.priority || '0.7',
      imageUrl: extra.imagePath ? toAbsoluteUrl(extra.imagePath, baseOrigin) : undefined,
      imageTitle: extra.title,
    });
  }

  return entries;
}

export function renderSitemapXml(entries: SitemapEntry[]): string {
  const urlsXml = entries
    .map((entry) => {
      const imageBlock = entry.imageUrl
        ? `\n    <image:image>\n      <image:loc>${escapeXml(entry.imageUrl)}</image:loc>${
            entry.imageTitle
              ? `\n      <image:title>${escapeXml(entry.imageTitle)}</image:title>`
              : ''
          }\n    </image:image>`
        : '';

      return `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <changefreq>${escapeXml(entry.changefreq)}</changefreq>
    <priority>${escapeXml(entry.priority)}</priority>${imageBlock}
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlsXml}
</urlset>
`;
}

export function renderRobotsTxt(origin?: string): string {
  const baseOrigin = resolveSiteOrigin(origin);
  return `User-agent: *
Allow: /
Disallow: /api/
Disallow: /seeker
Disallow: /owner
Disallow: /admin
Disallow: /agent
Disallow: /login
Disallow: /register
Disallow: /access-denied

Sitemap: ${baseOrigin}/sitemap.xml
`;
}
