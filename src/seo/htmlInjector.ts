import type { ResolvedSeoMeta } from './seoConfig.ts';

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeJsonForHtmlScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

/**
 * Serializes all SEO, Open Graph, Twitter Card, canonical, and JSON-LD tags
 * for server-side initial HTML injection or static prerendering.
 */
export function renderSeoTagsHtml(seo: ResolvedSeoMeta): string {
  const tags = [
    `<title>${escapeHtmlAttr(seo.title)}</title>`,
    `<link rel="canonical" href="${escapeHtmlAttr(seo.canonicalUrl)}" data-seo-managed="true" />`,
    `<meta name="description" content="${escapeHtmlAttr(seo.description)}" data-seo-managed="true" />`,
    `<meta name="robots" content="${escapeHtmlAttr(seo.robots)}" data-seo-managed="true" />`,
    `<meta property="og:title" content="${escapeHtmlAttr(seo.ogTitle)}" data-seo-managed="true" />`,
    `<meta property="og:description" content="${escapeHtmlAttr(seo.ogDescription)}" data-seo-managed="true" />`,
    `<meta property="og:image" content="${escapeHtmlAttr(seo.ogImage)}" data-seo-managed="true" />`,
    `<meta property="og:image:alt" content="${escapeHtmlAttr(seo.ogImageAlt)}" data-seo-managed="true" />`,
    `<meta property="og:url" content="${escapeHtmlAttr(seo.ogUrl)}" data-seo-managed="true" />`,
    `<meta property="og:type" content="${escapeHtmlAttr(seo.ogType)}" data-seo-managed="true" />`,
    `<meta property="og:site_name" content="${escapeHtmlAttr(seo.ogSiteName)}" data-seo-managed="true" />`,
    `<meta property="og:locale" content="${escapeHtmlAttr(seo.ogLocale)}" data-seo-managed="true" />`,
    `<meta name="twitter:card" content="${escapeHtmlAttr(seo.twitterCard)}" data-seo-managed="true" />`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(seo.twitterTitle)}" data-seo-managed="true" />`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(seo.twitterDescription)}" data-seo-managed="true" />`,
    `<meta name="twitter:image" content="${escapeHtmlAttr(seo.twitterImage)}" data-seo-managed="true" />`,
    `<meta name="twitter:image:alt" content="${escapeHtmlAttr(seo.twitterImageAlt)}" data-seo-managed="true" />`,
  ];

  if (seo.jsonLd) {
    tags.push(
      `<script type="application/ld+json" id="zbp-structured-data">${escapeJsonForHtmlScript(
        seo.jsonLd
      )}</script>`
    );
  }

  return tags.join('\n    ');
}

/**
 * Strips static baseline SEO/OG/Twitter/canonical tags from an HTML template
 * and injects the route-specific metadata into <head> without duplicates.
 */
export function injectSeoIntoHtml(htmlTemplate: string, seo: ResolvedSeoMeta): string {
  const cleaned = htmlTemplate
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<meta\b[^>]*name=["'](?:description|robots|twitter:[^"']+)["'][^>]*>/gi, '')
    .replace(/<meta\b[^>]*property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
      ''
    );

  const seoBlock = renderSeoTagsHtml(seo);

  if (/<\/head>/i.test(cleaned)) {
    return cleaned.replace(/<\/head>/i, `    ${seoBlock}\n  </head>`);
  }

  return `${seoBlock}\n${cleaned}`;
}
