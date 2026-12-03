import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMarketplace } from '../../context/MarketplaceContext';
import type { Property } from '../../types/marketplace';
import type { OgType } from '../../seo/seoConfig';
import { applySeoToDocument } from '../../seo/headManager';
import { resolveSeoForRoute } from '../../seo/resolveSeo';

export interface SeoHeadProps {
  title?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  type?: OgType;
  noIndex?: boolean;
  property?: Property | null;
  jsonLd?: Record<string, unknown> | null;
}

/**
 * Declarative per-page SEO override component.
 * Individual pages can pass custom titles, descriptions, or sharing images,
 * and PropertyDetails passes its live property object so OG tags update dynamically.
 */
export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  image,
  imageAlt,
  type,
  noIndex,
  property,
  jsonLd,
}) => {
  const { pathname, search } = useLocation();
  const { properties } = useMarketplace();

  useEffect(() => {
    const resolved = resolveSeoForRoute({
      pathname,
      search,
      properties,
      property,
      overrides: {
        title,
        description,
        image,
        imageAlt,
        type,
        robots: noIndex ? 'noindex, nofollow' : undefined,
        jsonLd,
      },
    });
    applySeoToDocument(resolved);
  }, [
    pathname,
    search,
    properties,
    property,
    title,
    description,
    image,
    imageAlt,
    type,
    noIndex,
    jsonLd,
  ]);

  return null;
};

/**
 * Global route-level SEO synchronizer mounted inside App.tsx.
 * Guarantees every route (including static, category, auth, and dashboard pages)
 * receives valid centralized Open Graph, Twitter Card, BreadcrumbList, and canonical tags.
 */
export const RouteSeoSync: React.FC = () => {
  const { pathname, search } = useLocation();
  const { properties } = useMarketplace();

  useEffect(() => {
    const resolved = resolveSeoForRoute({
      pathname,
      search,
      properties,
    });
    applySeoToDocument(resolved);
  }, [pathname, search, properties]);

  return null;
};
