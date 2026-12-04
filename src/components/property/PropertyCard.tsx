import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bath,
  BedDouble,
  Heart,
  MapPin,
  Maximize2,
  ShieldCheck,
} from 'lucide-react';
import { Property } from '../../types/marketplace';
import { formatINR } from '../../utils/formatters';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { useLanguage } from '../../context/LanguageContext';
import { getPropertyCategoryInfo } from '../../services/propertyService';
import { PropertyImage, VerificationBadge } from '../common/UIPrimitives';

interface PropertyCardProps {
  property: Property;
  layout?: 'grid' | 'list';
  headingLevel?: 'h2' | 'h3';
  animationDelayMs?: number;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  layout = 'grid',
  headingLevel = 'h3',
  animationDelayMs,
}) => {
  const HeadingTag = headingLevel;
  const { isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const { savedPropertyIds, toggleSaveProperty } = useMarketplace();
  const isSaved = isAuthenticated && savedPropertyIds.includes(property.id);
  const [heartPopped, setHeartPopped] = React.useState(false);
  const detailPath =
    property.intent === 'pg' ? `/pg/${property.id}` : `/property/${property.id}`;
  const categoryInfo = getPropertyCategoryInfo(property);
  const badgeLabel =
    categoryInfo.bucket === 'buy'
      ? t.card.saleBadge
      : categoryInfo.bucket === 'rent'
      ? t.card.rentBadge
      : categoryInfo.bucket === 'hostel'
      ? t.card.hostelBadge
      : categoryInfo.bucket === 'pg'
      ? t.card.pgBadge
      : t.card.roomBadge;

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated) {
      setHeartPopped(true);
      window.setTimeout(() => setHeartPopped(false), 300);
    }
    toggleSaveProperty(property.id);
  };

  const staggerStyle =
    animationDelayMs !== undefined ? { animationDelay: `${animationDelayMs}ms` } : undefined;
  const staggerClass = animationDelayMs !== undefined ? 'animate-zbp-fade-up' : '';

  if (layout === 'list') {
    return (
      <Link
        to={detailPath}
        style={staggerStyle}
        className={`group flex flex-col sm:flex-row bg-white border border-[#E5E7EB] rounded-xl overflow-hidden hover:border-[#F26522]/70 hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${staggerClass}`}
      >
        <div className="relative sm:w-72 shrink-0 aspect-[4/3] sm:aspect-auto bg-[#F7F7F5] overflow-hidden">
          <PropertyImage
            src={property.images[0]}
            alt={property.title}
            className="w-full h-full group-hover:scale-[1.035] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-md border text-[11px] font-bold tracking-wide shadow-xs ${categoryInfo.badgeClass}`}
          >
            {badgeLabel}
          </span>
          <button
            type="button"
            onClick={handleSave}
            aria-label={isSaved ? t.card.removeSaved : t.card.saveListing}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-[#111111] flex items-center justify-center shadow-xs hover:scale-105 active:scale-90 transition-transform duration-150 cursor-pointer"
          >
            <Heart
              className={`w-4 h-4 transition-colors duration-150 ${
                heartPopped ? 'animate-zbp-heart-pop' : ''
              } ${
                isSaved ? 'fill-[#F26522] text-[#F26522]' : 'text-[#6B7280]'
              }`}
            />
          </button>
        </div>

        <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                <span className="font-semibold text-[#F26522]">{property.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#111111]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#F26522]" />
                  {t.card.zeroBrokerage}
                </span>
              </div>
              <VerificationBadge level={property.verificationLevel} />
            </div>

            <HeadingTag className="mt-2 font-display text-base sm:text-lg font-semibold text-[#111111] group-hover:text-[#F26522] transition-colors duration-150">
              {property.title}
            </HeadingTag>

            <p className="mt-1 flex items-center gap-1.5 text-sm text-[#6B7280] min-w-0">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#F26522]" />
              <span className="shrink-0">{property.locality}, Anand</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{property.landmark}</span>
            </p>
          </div>

          <div className="pt-3 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 sm:gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6B7280] tabular-nums">
              {property.bedrooms > 0 && (
                <span className="inline-flex items-center gap-1">
                  <BedDouble className="w-3.5 h-3.5" /> {property.bedrooms} {t.card.bed}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Bath className="w-3.5 h-3.5" /> {property.bathrooms} {t.card.bath}
              </span>
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5" /> {property.areaSqFt} {t.card.sqft}
              </span>
              <span>{property.furnishing}</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 w-full sm:w-auto">
              <div className="font-display text-lg font-bold text-[#111111] tabular-nums">
                {formatINR(property.price, property.priceUnit)}
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522] group-hover:translate-x-1 transition-transform duration-200">
                {t.card.viewDetails}
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={detailPath}
      style={staggerStyle}
      className={`group flex flex-col bg-white border border-[#E5E7EB] rounded-xl overflow-hidden hover:border-[#F26522]/70 hover:-translate-y-1 hover:shadow-md transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${staggerClass}`}
    >
      <div className="relative aspect-[4/3] bg-[#F7F7F5] overflow-hidden">
        <PropertyImage
          src={property.images[0]}
          alt={property.title}
          className="w-full h-full group-hover:scale-[1.035] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
        />
        <span
          className={`absolute top-3 left-3 px-2.5 py-1 rounded-md border text-[11px] font-bold tracking-wide shadow-xs ${categoryInfo.badgeClass}`}
        >
          {badgeLabel}
        </span>
        <button
          type="button"
          onClick={handleSave}
          aria-label={isSaved ? t.card.removeSaved : t.card.saveListing}
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-[#111111] flex items-center justify-center shadow-xs hover:scale-105 active:scale-90 transition-transform duration-150 cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 transition-colors duration-150 ${
              heartPopped ? 'animate-zbp-heart-pop' : ''
            } ${
              isSaved ? 'fill-[#F26522] text-[#F26522]' : 'text-[#6B7280]'
            }`}
          />
        </button>
        <div className="absolute bottom-3 left-3">
          <VerificationBadge level={property.verificationLevel} />
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280]">
            <span className="font-semibold text-[#F26522]">{property.propertyType}</span>
            <span className="inline-flex items-center gap-1 font-medium text-[#111111]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F26522]" />
              {t.card.zeroBrokerage}
            </span>
          </div>

          <HeadingTag className="mt-1.5 font-display text-base font-semibold text-[#111111] line-clamp-2 sm:line-clamp-1 group-hover:text-[#F26522] transition-colors duration-150">
            {property.title}
          </HeadingTag>

          <p className="mt-1 flex items-center gap-1 text-sm text-[#6B7280] truncate">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#F26522]" />
            <span className="truncate">{property.locality}, Anand</span>
          </p>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#E5E7EB]">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <span className="font-display text-lg font-bold text-[#111111] tabular-nums">
              {formatINR(property.price, property.priceUnit)}
            </span>
            <span className="text-xs text-[#6B7280]">{property.furnishing}</span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B7280] tabular-nums">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
              {property.bedrooms > 0 && (
                <span>
                  {property.bedrooms} {t.card.bhk}
                </span>
              )}
              {property.bedrooms > 0 && <span aria-hidden="true">·</span>}
              <span>
                {property.bathrooms} {t.card.bath}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {property.areaSqFt} {t.card.sqft}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 font-semibold text-[#F26522] shrink-0 group-hover:translate-x-1 transition-transform duration-200">
              {t.card.viewDetails}
              <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};
