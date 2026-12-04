import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FileCode2, Globe, MapPin } from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { buildSitemapEntries } from '../../seo/sitemap';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { Card } from '../../components/common/Card';
import { PageHeading } from '../../components/common/PageHeading';

export const SitemapPage: React.FC = () => {
  const { properties } = useMarketplace();

  const entries = useMemo(() => {
    return buildSitemapEntries({ properties });
  }, [properties]);

  const marketplaceEntries = entries.filter((e) => e.section === 'Marketplace');
  const infoEntries = entries.filter((e) => e.section === 'Information & Trust');
  const propertyEntries = entries.filter((e) => e.section === 'Properties & PGs');

  return (
    <div className="zbp-container py-5 sm:py-10 space-y-6 sm:space-y-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Sitemap' }]} />
      <PageHeading
        eyebrow="Dynamic Discovery Index"
        title="Sitemap — Public Pages & Verified Listings"
        subtitle={`Currently indexing ${entries.length} public URLs (${propertyEntries.length} live verified properties & PGs) with automatic updates as new listings are approved.`}
        size="lg"
        bordered
        action={
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold hover:bg-[#D95316] transition-colors"
            >
              <FileCode2 className="w-4 h-4" />
              View XML Sitemap
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="/robots.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111111] hover:border-[#F26522] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#F26522]" />
              robots.txt
            </a>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card padding="md" className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Marketplace &amp; Property Categories ({marketplaceEntries.length})
          </h2>
          <ul className="space-y-2.5 text-sm">
            {marketplaceEntries.map((item) => (
              <li key={item.path} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <Link
                  to={item.path}
                  className="font-medium text-[#111111] hover:text-[#F26522] transition-colors"
                >
                  {item.title}
                </Link>
                <span className="font-mono text-xs text-[#6B7280] shrink-0">{item.path}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card padding="md" className="space-y-4">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Trust, Policy &amp; Information ({infoEntries.length})
          </h2>
          <ul className="space-y-2.5 text-sm">
            {infoEntries.map((item) => (
              <li key={item.path} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <Link
                  to={item.path}
                  className="font-medium text-[#111111] hover:text-[#F26522] transition-colors"
                >
                  {item.title}
                </Link>
                <span className="font-mono text-xs text-[#6B7280] shrink-0">{item.path}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card padding="md" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#111111]">
            Live Verified Properties &amp; PGs ({propertyEntries.length})
          </h2>
          <span className="text-xs text-[#6B7280]">
            Automatically updates whenever listings are created, approved, or removed
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {propertyEntries.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="p-3.5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] hover:border-[#F26522] transition-colors flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-semibold text-[#111111] truncate">{item.title}</div>
                <div className="mt-1 flex items-center gap-2 text-xs text-[#6B7280] font-mono">
                  <MapPin className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
                  <span className="truncate">{item.path}</span>
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#6B7280] shrink-0">{item.lastmod}</span>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
};
