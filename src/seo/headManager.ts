import type { ResolvedSeoMeta } from './seoConfig.ts';

function upsertMetaTag(
  attributeName: 'name' | 'property',
  attributeValue: string,
  content: string
): void {
  const selector = `meta[${attributeName}="${attributeValue}"]`;
  const existing = Array.from(document.head.querySelectorAll<HTMLMetaElement>(selector));

  // Remove duplicate tags generated during previous navigations or static HTML fallbacks
  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }

  let tag = existing[0];
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attributeName, attributeValue);
    document.head.appendChild(tag);
  }

  tag.setAttribute('content', content);
  tag.setAttribute('data-seo-managed', 'true');
}

function upsertCanonicalLink(href: string): void {
  const existing = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]'));

  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }

  let link = existing[0];
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }

  link.setAttribute('href', href);
  link.setAttribute('data-seo-managed', 'true');
}

function upsertJsonLd(jsonLd?: Record<string, unknown> | null): void {
  const existing = Array.from(
    document.head.querySelectorAll<HTMLScriptElement>('script[type="application/ld+json"]')
  );

  for (let i = 1; i < existing.length; i += 1) {
    existing[i].remove();
  }

  const current = existing[0];
  if (!jsonLd) {
    if (current) current.remove();
    return;
  }

  let script = current;
  if (!script) {
    script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    script.setAttribute('id', 'zbp-structured-data');
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(jsonLd);
}

/**
 * Updates document head metadata in place and removes duplicate OG, Twitter,
 * canonical, or JSON-LD tags during client-side route transitions.
 */
export function applySeoToDocument(seo: ResolvedSeoMeta): void {
  if (typeof document === 'undefined') return;

  document.title = seo.title;

  upsertCanonicalLink(seo.canonicalUrl);
  upsertMetaTag('name', 'description', seo.description);
  upsertMetaTag('name', 'robots', seo.robots);

  // Open Graph tags
  upsertMetaTag('property', 'og:title', seo.ogTitle);
  upsertMetaTag('property', 'og:description', seo.ogDescription);
  upsertMetaTag('property', 'og:image', seo.ogImage);
  upsertMetaTag('property', 'og:image:alt', seo.ogImageAlt);
  upsertMetaTag('property', 'og:url', seo.ogUrl);
  upsertMetaTag('property', 'og:type', seo.ogType);
  upsertMetaTag('property', 'og:site_name', seo.ogSiteName);
  upsertMetaTag('property', 'og:locale', seo.ogLocale);

  // Twitter Card tags
  upsertMetaTag('name', 'twitter:card', seo.twitterCard);
  upsertMetaTag('name', 'twitter:title', seo.twitterTitle);
  upsertMetaTag('name', 'twitter:description', seo.twitterDescription);
  upsertMetaTag('name', 'twitter:image', seo.twitterImage);
  upsertMetaTag('name', 'twitter:image:alt', seo.twitterImageAlt);

  // Schema.org JSON-LD
  upsertJsonLd(seo.jsonLd);
}
