import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Flag,
  Heart,
  Lock,
  LogIn,
  MapPin,
  Send,
  ShieldCheck,
  Star,
  UserCheck,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import { VERIFICATION_LEVEL_INFO } from '../mock';
import {
  getPropertyCategoryInfo,
  propertyService,
  sanitizePropertyForPublic,
} from '../services/propertyService';
import { formatINR } from '../utils/formatters';
import { validateDateNotPast, validateRequired } from '../utils/validators';
import { PropertyCard } from '../components/property/PropertyCard';
import { PropertyGallery } from '../components/property/PropertyGallery';
import { Breadcrumbs, type BreadcrumbItem } from '../components/common/Breadcrumbs';
import { VerificationBadge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { SeoHead } from '../components/seo/SeoHead';

export const PropertyDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { t } = useLanguage();
  const {
    properties,
    savedPropertyIds,
    toggleSaveProperty,
    submitEnquiry,
    bookVisit,
    submitReportOrAppeal,
    reviews,
    pushToast,
    promptLoginToast,
  } = useMarketplace();

  const rawProperty = propertyService.getPropertyById(properties, id);
  const property = useMemo(
    () => (rawProperty ? sanitizePropertyForPublic(rawProperty, isAuthenticated) : undefined),
    [rawProperty, isAuthenticated]
  );

  const [activeTab, setActiveTab] = useState<'enquiry' | 'visit'>('enquiry');

  const [enquiryMsg, setEnquiryMsg] = useState(
    'Hello, I am interested in this listing and would like to connect directly regarding availability.'
  );
  const [moveInDate, setMoveInDate] = useState('2026-12-05');
  const [occupation, setOccupation] = useState('Student / Working Professional');
  const [enquirySentId, setEnquirySentId] = useState<string | null>(null);

  const [visitDate, setVisitDate] = useState('2026-12-03');
  const [visitSlot, setVisitSlot] = useState('05:00 PM – 05:30 PM');
  const [visitBooked, setVisitBooked] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Suspected Broker / Commission Demand');
  const [reportDetails, setReportDetails] = useState('');

  const [enquiryErrors, setEnquiryErrors] = useState<{
    moveInDate?: string;
    occupation?: string;
    enquiryMsg?: string;
  }>({});
  const [visitErrors, setVisitErrors] = useState<{
    visitDate?: string;
    visitSlot?: string;
  }>({});
  const [reportError, setReportError] = useState('');

  if (!property || !rawProperty) {
    return (
      <div className="zbp-container py-16">
        <SeoHead noIndex title="Property Not Found | ZERO BROKER PROPERTY" />
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Property Not Found' }]} />
        <EmptyState
          headingLevel="h1"
          title="Property Not Found"
          description="The listing ID you requested may have been removed or is no longer active."
          action={
            <Link to="/browse">
              <Button variant="primary">Browse Listings</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const categoryInfo = getPropertyCategoryInfo(property);
  const isSaved = isAuthenticated && savedPropertyIds.includes(property.id);
  const verificationInfo = VERIFICATION_LEVEL_INFO[property.verificationLevel];
  const propertyReviews = reviews.filter((r) => r.propertyId === property.id);
  const similarProperties = propertyService.getSimilarProperties(properties, rawProperty, 3);
  const loginRedirectUrl = `/login?next=${encodeURIComponent(location.pathname)}`;

  const breadcrumbItems: BreadcrumbItem[] = [
    { label: t.breadcrumbs.home, to: '/' },
    { label: categoryInfo.shortLabel, to: categoryInfo.route },
    {
      label: property.locality,
      to: `${categoryInfo.route.split('?')[0]}?locality=${encodeURIComponent(property.locality)}`,
    },
    { label: property.title },
  ];

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      promptLoginToast('Please login to send direct enquiries to property owners.', location.pathname);
      return;
    }
    const moveInErr = validateDateNotPast(moveInDate, 'Expected move-in date');
    const occupationErr = validateRequired(occupation, 'Profile / Occupation', 3);
    const msgErr = validateRequired(enquiryMsg, 'Message to owner', 10);

    if (moveInErr || occupationErr || msgErr) {
      setEnquiryErrors({
        moveInDate: moveInErr || undefined,
        occupation: occupationErr || undefined,
        enquiryMsg: msgErr || undefined,
      });
      pushToast('Please fix the highlighted enquiry fields', undefined, 'warning');
      return;
    }
    setEnquiryErrors({});
    const created = submitEnquiry({
      propertyId: property.id,
      message: enquiryMsg.trim(),
      moveInDate,
      occupation: occupation.trim(),
    });
    if (created) {
      setEnquirySentId(created.id);
    }
  };

  const handleVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      promptLoginToast('Please login to schedule a direct property visit.', location.pathname);
      return;
    }
    const dateErr = validateDateNotPast(visitDate, 'Preferred visit date');
    const slotErr = validateRequired(visitSlot, 'Time slot');

    if (dateErr || slotErr) {
      setVisitErrors({
        visitDate: dateErr || undefined,
        visitSlot: slotErr || undefined,
      });
      pushToast('Please select a valid visit date and time slot', undefined, 'warning');
      return;
    }
    setVisitErrors({});
    bookVisit({
      propertyId: property.id,
      date: visitDate,
      slot: visitSlot,
    });
    setVisitBooked(true);
  };

  const handleReportSubmit = () => {
    const detailsErr = validateRequired(reportDetails, 'Report details', 10);
    if (detailsErr) {
      setReportError(detailsErr);
      return;
    }
    setReportError('');
    submitReportOrAppeal({
      type: 'Property Report',
      targetId: property.id,
      targetTitle: property.title,
      submittedBy: user ? `${user.name} (${user.role})` : 'Marketplace Visitor',
      reason: reportReason,
      details: reportDetails.trim(),
    });
    setReportOpen(false);
    setReportDetails('');
  };

  const seekerPortalLink =
    isAuthenticated && user?.role === 'seeker'
      ? '/seeker/enquiries'
      : '/login?next=/seeker/enquiries&intent=seeker';

  return (
    <div className="zbp-container py-5 sm:py-8">
      <SeoHead property={rawProperty} />

      <Breadcrumbs items={breadcrumbItems} />

      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="group inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] hover:text-[#F26522] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-0.5" />
          {t.details.backToResults}
        </button>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <Button
            variant="outline"
            size="small"
            onClick={() => toggleSaveProperty(property.id)}
            icon={
              <Heart
                className={`w-4 h-4 ${isSaved ? 'fill-[#F26522] text-[#F26522]' : ''}`}
              />
            }
            className={isSaved ? 'bg-[#FFF3EC] border-[#F26522] text-[#F26522]' : ''}
          >
            {isSaved ? t.details.saved : t.details.saveListing}
          </Button>

          <Button
            variant="outline"
            size="small"
            onClick={() => {
              if (!isAuthenticated) {
                promptLoginToast(
                  'Please login to submit a property report or flag a listing.',
                  location.pathname
                );
                return;
              }
              setReportOpen(true);
            }}
            icon={<Flag className="w-4 h-4" />}
            className="text-[#6B7280] hover:text-red-700 hover:border-red-300"
          >
            {t.details.reportListing}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
        {/* Left Main Content */}
        <div className="lg:col-span-8 space-y-6">
          <PropertyGallery images={property.images} title={property.title} />

          {/* 1. Primary Overview Card */}
          <Card padding="md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                <span
                  className={`px-2.5 py-1 rounded-md border text-[11px] font-bold tracking-wide ${categoryInfo.badgeClass}`}
                >
                  {categoryInfo.label}
                </span>
                <span className="font-semibold text-[#111111]">{property.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#F26522]">{t.details.zeroBrokerage}</span>
                {property.genderPreference && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{property.genderPreference} Stay</span>
                  </>
                )}
              </div>
              <VerificationBadge level={property.verificationLevel} showFull />
            </div>

            <h1 className="mt-3 font-display text-xl sm:text-3xl font-bold text-[#111111] leading-snug">
              {property.title} — {property.locality}, Anand
            </h1>

            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-[#6B7280]">
              <MapPin className="w-4 h-4 text-[#F26522] shrink-0" />
              {isAuthenticated ? (
                <span>{property.address}</span>
              ) : (
                <span>
                  {property.locality}, Anand, Gujarat{' '}
                  <button
                    type="button"
                    onClick={() =>
                      promptLoginToast(
                        'Login to view exact street address and owner details.',
                        location.pathname
                      )
                    }
                    className="ml-1 text-xs font-semibold text-[#F26522] hover:underline cursor-pointer"
                  >
                    {t.details.loginExactAddress}
                  </button>
                </span>
              )}
            </div>

            {/* Key Price & Config Summary */}
            <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-4 sm:pt-5 border-t border-[#E5E7EB]">
              <div>
                <div className="text-xs text-[#6B7280]">
                  {property.priceUnit === 'month' ? t.details.monthlyRent : t.details.salePrice}
                </div>
                <div className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#F26522] tabular-nums">
                  {formatINR(property.price, property.priceUnit)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">{t.details.securityDeposit}</div>
                <div className="mt-0.5 font-display text-sm sm:text-base font-semibold text-[#111111] tabular-nums">
                  {property.deposit > 0 ? formatINR(property.deposit) : t.details.notApplicable}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">{t.details.configuration}</div>
                <div className="mt-0.5 font-display text-sm sm:text-base font-semibold text-[#111111] tabular-nums">
                  {property.bedrooms > 0 ? `${property.bedrooms} ${t.card.bed} · ` : ''}
                  {property.bathrooms} {t.card.bath}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">{t.details.carpetArea}</div>
                <div className="mt-0.5 font-display text-sm sm:text-base font-semibold text-[#111111] tabular-nums">
                  {property.areaSqFt} {t.card.sqft}
                </div>
              </div>
            </div>
          </Card>

          {/* 2. Property Specifications */}
          <Card padding="md">
            <h2 className="font-display text-lg font-bold text-[#111111]">
              {t.details.keySpecs}
            </h2>
            <div className="mt-4 grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 text-sm">
              <div className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB]">
                <span className="text-xs text-[#6B7280] block">{t.details.furnishingStatus}</span>
                <span className="font-semibold text-[#111111] mt-0.5 block">
                  {property.furnishing}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB]">
                <span className="text-xs text-[#6B7280] block">{t.details.availability}</span>
                <span className="font-semibold text-[#111111] mt-0.5 block">
                  {property.availableFrom}
                </span>
              </div>
              <div className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB]">
                <span className="text-xs text-[#6B7280] block">{t.details.brokerageFee}</span>
                <span className="font-semibold text-[#F26522] mt-0.5 block">
                  {t.details.zeroFeeLabel}
                </span>
              </div>
              {isAuthenticated ? (
                <>
                  <div className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB]">
                    <span className="text-xs text-[#6B7280] block">Floor &amp; Building</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block">
                      {property.floorInfo}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] min-[360px]:col-span-2">
                    <span className="text-xs text-[#6B7280] block">Preferred Residents</span>
                    <span className="font-semibold text-[#111111] mt-0.5 block">
                      {property.preferredTenants}
                    </span>
                  </div>
                </>
              ) : (
                <div className="min-[360px]:col-span-2 sm:col-span-3 p-3.5 rounded-lg bg-[#FFF3EC]/70 border border-[#FBD5BF] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-[#111111]">
                    <Lock className="w-4 h-4 text-[#F26522] shrink-0" />
                    <span>{t.details.lockedNotice}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      promptLoginToast(
                        'Login to view complete property specifications and owner details.',
                        location.pathname
                      )
                    }
                    className="text-xs font-semibold text-[#F26522] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    {t.details.unlockSpecs}
                  </button>
                </div>
              )}
            </div>
          </Card>

          {/* 3. PG / Hostel Room Sharing Matrix */}
          {property.pgOptions && property.pgOptions.length > 0 && (
            <Card padding="md">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                PG &amp; Hostel Sharing Options
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Bed counts and monthly rates published directly by the property operator.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E7EB] text-xs text-[#6B7280]">
                      <th className="py-2.5 pr-4 font-medium">Room Sharing</th>
                      <th className="py-2.5 px-4 font-medium">Meals</th>
                      <th className="py-2.5 px-4 font-medium">Available Beds</th>
                      <th className="py-2.5 pl-4 text-right font-medium">Monthly Rent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {property.pgOptions.map((opt) => (
                      <tr key={opt.label} className="border-b border-[#E5E7EB] last:border-b-0">
                        <td className="py-3 pr-4 font-medium text-[#111111]">{opt.label}</td>
                        <td className="py-3 px-4 text-[#6B7280]">
                          {opt.mealsIncluded ? '3 Meals Included' : 'Room Only'}
                        </td>
                        <td className="py-3 px-4 tabular-nums">
                          <span className="font-semibold text-[#F26522]">{opt.bedsAvailable}</span>
                          <span className="text-[#6B7280]"> / {opt.totalBeds} beds</span>
                        </td>
                        <td className="py-3 pl-4 text-right font-semibold text-[#111111] tabular-nums">
                          {formatINR(opt.monthlyRent, 'month')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* 4. Description, Amenities & House Rules */}
          <Card padding="md" className="space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#111111]">
                {t.details.descriptionTitle}
              </h2>
              {isAuthenticated ? (
                <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">
                  {property.description}
                </p>
              ) : (
                <div className="mt-2.5 p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 text-sm text-[#6B7280]">
                    <Lock className="w-4 h-4 text-[#F26522] shrink-0 mt-0.5" />
                    <span>{t.details.lockedDescription}</span>
                  </div>
                  <Link
                    to={loginRedirectUrl}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F26522] hover:underline whitespace-nowrap"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    {t.details.loginToRead}
                  </Link>
                </div>
              )}
            </div>

            <div className="pt-5 border-t border-[#E5E7EB]">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                {t.details.amenitiesTitle}
              </h2>
              <div className="mt-3 grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3">
                {property.amenities.map((am) => (
                  <div key={am} className="flex items-center gap-2 text-sm text-[#111111]">
                    <CheckCircle2 className="w-4 h-4 text-[#F26522] shrink-0" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>

            {isAuthenticated && property.houseRules.length > 0 && (
              <div className="pt-5 border-t border-[#E5E7EB]">
                <h2 className="font-display text-lg font-bold text-[#111111]">
                  {t.details.houseRulesTitle}
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-[#6B7280]">
                  {property.houseRules.map((rule) => (
                    <li key={rule}>· {rule}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-5 border-t border-[#E5E7EB]">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                {t.details.locationProximityTitle}
              </h2>
              <div className="mt-3 p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#111111]">
                    {property.locality}, Anand, Gujarat
                  </div>
                  <div className="text-xs text-[#6B7280] mt-0.5">{property.landmark}</div>
                </div>
                <span className="text-xs font-semibold text-[#F26522]">
                  {property.studentFriendly ? 'Student & Campus Convenient' : 'Residential Neighbourhood'}
                </span>
              </div>
            </div>
          </Card>

          {/* 5. Verification Record */}
          <Card padding="md" background="tint">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[#111111] flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#F26522]" />
                Verification Record: {verificationInfo.label}
              </h2>
              <Link
                to="/how-verification-works"
                className="text-xs font-semibold text-[#F26522] underline"
              >
                How L0–L4 works
              </Link>
            </div>
            <p className="mt-2 text-sm text-[#111111]">{verificationInfo.summary}</p>
            <p className="mt-1.5 text-xs text-[#6B7280]">
              Verification Note: {verificationInfo.demoNote} Always inspect original ownership documents before paying any deposit.
            </p>
          </Card>

          {/* 6. Resident Reviews */}
          {propertyReviews.length > 0 && (
            <Card padding="md">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Resident Reviews ({propertyReviews.length})
              </h2>
              <div className="mt-4 space-y-4">
                {propertyReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="pb-4 border-b border-[#E5E7EB] last:border-b-0 last:pb-0"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#111111]">
                        {rev.authorName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F26522]">
                        <Star className="w-3.5 h-3.5 fill-[#FFB21A] text-[#FFB21A]" />
                        {rev.rating}.0
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#6B7280]">{rev.comment}</p>
                    <p className="mt-1 text-xs text-[#6B7280]/75">{rev.createdAt}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Right Sticky Action Panel */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {!isAuthenticated ? (
            <Card padding="md" className="border-t-4 border-t-[#F26522]">
              <div className="w-11 h-11 rounded-full bg-[#FFF3EC] text-[#F26522] flex items-center justify-center mb-4">
                <Lock className="w-5 h-5" />
              </div>

              <h2 className="font-display text-lg font-bold text-[#111111]">
                {t.details.connectOwnerTitle}
              </h2>
              <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">
                {t.details.connectOwnerSubtitle}
              </p>

              <div className="mt-5 space-y-2.5">
                <Link
                  to={loginRedirectUrl}
                  className="w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] active:scale-[0.98] transition-all duration-150"
                >
                  <LogIn className="w-4 h-4" />
                  {t.details.loginCta}
                </Link>

                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 pt-1">
                  <Button
                    variant="outline"
                    size="small"
                    fullWidth
                    onClick={() =>
                      promptLoginToast(
                        'Please login to send direct enquiries to property owners.',
                        location.pathname
                      )
                    }
                    icon={<Send className="w-3.5 h-3.5" />}
                  >
                    {t.details.sendEnquiry}
                  </Button>
                  <Button
                    variant="outline"
                    size="small"
                    fullWidth
                    onClick={() =>
                      promptLoginToast(
                        'Please login to schedule a direct property visit.',
                        location.pathname
                      )
                    }
                    icon={<Calendar className="w-3.5 h-3.5" />}
                  >
                    {t.details.bookVisit}
                  </Button>
                </div>
              </div>

              <p className="mt-4 pt-4 border-t border-[#E5E7EB] text-[11px] text-[#6B7280] text-center leading-relaxed">
                {t.details.noBrokerFooter}
              </p>
            </Card>
          ) : (
            <Card padding="md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-[#FFF3EC] text-[#F26522] flex items-center justify-center font-display font-bold">
                    {property.ownerName.charAt(0) || 'O'}
                  </div>
                  <div>
                    <div className="text-xs text-[#6B7280]">Direct Property Owner</div>
                    <div className="font-display text-base font-semibold text-[#111111]">
                      {property.ownerName}
                    </div>
                  </div>
                </div>
                <UserCheck className="w-5 h-5 text-[#F26522]" />
              </div>

              <div className="mt-4 p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#6B7280]">
                  <Lock className="w-3.5 h-3.5 text-[#F26522]" />
                  Verified Contact
                </span>
                <span className="font-mono font-medium text-[#111111]">
                  {property.ownerPhoneMasked}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F7F7F5]">
                <button
                  type="button"
                  onClick={() => setActiveTab('enquiry')}
                  className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === 'enquiry'
                      ? 'bg-white text-[#F26522] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111111]'
                  }`}
                >
                  Send Enquiry
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('visit')}
                  className={`py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === 'visit'
                      ? 'bg-white text-[#F26522] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#111111]'
                  }`}
                >
                  Book Visit
                </button>
              </div>

              {activeTab === 'enquiry' ? (
                <form
                  key="enquiry-tab"
                  onSubmit={handleEnquirySubmit}
                  noValidate
                  className="mt-4 space-y-3.5 animate-zbp-fade-up"
                >
                  {enquirySentId ? (
                    <div className="p-4 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] text-sm">
                      <div className="font-semibold text-[#111111]">
                        Enquiry {enquirySentId} Sent!
                      </div>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        Visible in your Seeker Dashboard and in {property.ownerName}&apos;s Owner Lead Inbox.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Link to={seekerPortalLink}>
                          <Button variant="primary" size="small">
                            {user?.role === 'seeker'
                              ? 'View in My Enquiries'
                              : 'Track Enquiry'}
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="small"
                          onClick={() => setEnquirySentId(null)}
                        >
                          Send Another
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label
                          htmlFor="enquiry-movein"
                          className="block text-xs font-medium text-[#6B7280] mb-1"
                        >
                          Expected Move-in Date
                        </label>
                        <input
                          id="enquiry-movein"
                          type="date"
                          value={moveInDate}
                          onChange={(e) => {
                            setMoveInDate(e.target.value);
                            if (enquiryErrors.moveInDate) {
                              setEnquiryErrors((prev) => ({ ...prev, moveInDate: undefined }));
                            }
                          }}
                          className={`w-full h-10 px-3 rounded-lg border text-sm ${
                            enquiryErrors.moveInDate ? 'border-red-500' : 'border-[#E5E7EB]'
                          }`}
                        />
                        {enquiryErrors.moveInDate && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {enquiryErrors.moveInDate}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="enquiry-profile"
                          className="block text-xs font-medium text-[#6B7280] mb-1"
                        >
                          Your Profile (Student / Family / Profession)
                        </label>
                        <input
                          id="enquiry-profile"
                          type="text"
                          value={occupation}
                          onChange={(e) => {
                            setOccupation(e.target.value);
                            if (enquiryErrors.occupation) {
                              setEnquiryErrors((prev) => ({ ...prev, occupation: undefined }));
                            }
                          }}
                          className={`w-full h-10 px-3 rounded-lg border text-sm ${
                            enquiryErrors.occupation ? 'border-red-500' : 'border-[#E5E7EB]'
                          }`}
                        />
                        {enquiryErrors.occupation && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {enquiryErrors.occupation}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="enquiry-message"
                          className="block text-xs font-medium text-[#6B7280] mb-1"
                        >
                          Message to Owner
                        </label>
                        <textarea
                          id="enquiry-message"
                          rows={3}
                          value={enquiryMsg}
                          onChange={(e) => {
                            setEnquiryMsg(e.target.value);
                            if (enquiryErrors.enquiryMsg) {
                              setEnquiryErrors((prev) => ({ ...prev, enquiryMsg: undefined }));
                            }
                          }}
                          className={`w-full p-3 rounded-lg border text-sm ${
                            enquiryErrors.enquiryMsg ? 'border-red-500' : 'border-[#E5E7EB]'
                          }`}
                        />
                        {enquiryErrors.enquiryMsg && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {enquiryErrors.enquiryMsg}
                          </p>
                        )}
                      </div>
                      <Button
                        type="submit"
                        variant="primary"
                        size="large"
                        fullWidth
                        icon={<Send className="w-4 h-4" />}
                      >
                        Send Zero-Brokerage Enquiry
                      </Button>
                    </>
                  )}
                </form>
              ) : (
                <form
                  key="visit-tab"
                  onSubmit={handleVisitSubmit}
                  noValidate
                  className="mt-4 space-y-3.5 animate-zbp-fade-up"
                >
                  {visitBooked ? (
                    <div className="p-4 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] text-sm">
                      <div className="font-semibold text-[#111111]">Visit Request Recorded</div>
                      <p className="mt-1 text-xs text-[#6B7280]">
                        Slot: {visitDate} ({visitSlot}). Track confirmation inside your Seeker Portal.
                      </p>
                      <Link to={seekerPortalLink} className="mt-3 inline-block">
                        <Button variant="primary" size="small">
                          Open Upcoming Visits
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <>
                      <div>
                        <label
                          htmlFor="visit-date"
                          className="block text-xs font-medium text-[#6B7280] mb-1"
                        >
                          Preferred Visit Date
                        </label>
                        <input
                          id="visit-date"
                          type="date"
                          value={visitDate}
                          onChange={(e) => {
                            setVisitDate(e.target.value);
                            if (visitErrors.visitDate) {
                              setVisitErrors((prev) => ({ ...prev, visitDate: undefined }));
                            }
                          }}
                          className={`w-full h-10 px-3 rounded-lg border text-sm ${
                            visitErrors.visitDate ? 'border-red-500' : 'border-[#E5E7EB]'
                          }`}
                        />
                        {visitErrors.visitDate && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {visitErrors.visitDate}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="visit-slot"
                          className="block text-xs font-medium text-[#6B7280] mb-1"
                        >
                          Time Slot
                        </label>
                        <select
                          id="visit-slot"
                          value={visitSlot}
                          onChange={(e) => {
                            setVisitSlot(e.target.value);
                            if (visitErrors.visitSlot) {
                              setVisitErrors((prev) => ({ ...prev, visitSlot: undefined }));
                            }
                          }}
                          className={`w-full h-10 px-3 rounded-lg border text-sm bg-white ${
                            visitErrors.visitSlot ? 'border-red-500' : 'border-[#E5E7EB]'
                          }`}
                        >
                          <option>10:30 AM – 11:00 AM</option>
                          <option>11:30 AM – 12:00 PM</option>
                          <option>04:00 PM – 04:30 PM</option>
                          <option>05:00 PM – 05:30 PM</option>
                          <option>06:00 PM – 06:30 PM</option>
                        </select>
                        {visitErrors.visitSlot && (
                          <p className="mt-1 text-xs font-medium text-red-700">
                            {visitErrors.visitSlot}
                          </p>
                        )}
                      </div>
                      <Button
                        type="submit"
                        variant="primary"
                        size="large"
                        fullWidth
                        icon={<Calendar className="w-4 h-4" />}
                      >
                        Request Property Visit
                      </Button>
                    </>
                  )}
                </form>
              )}

              <p className="mt-4 text-[11px] text-[#6B7280] text-center">
                Strictly No-Broker Platform · Never pay advance fees before inspecting the property.
              </p>
            </Card>
          )}
        </aside>
      </div>

      {similarProperties.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#E5E7EB]">
          <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">
            {t.details.similarTitle}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}

      <ConfirmDialog
        open={reportOpen}
        title={`Report ${property.id}`}
        description="Help keep ZERO BROKER PROPERTY strictly broker-free and accurate. Reports are reviewed in the Admin Trust & Safety queue."
        confirmLabel="Submit Report"
        tone="danger"
        onConfirm={handleReportSubmit}
        onCancel={() => {
          setReportOpen(false);
          setReportError('');
        }}
      >
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#6B7280] mb-1">Reason</label>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
            >
              <option>Suspected Broker / Commission Demand</option>
              <option>Incorrect Rent or Deposit</option>
              <option>Property Already Rented / Sold</option>
              <option>Misleading Photos or Address</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#6B7280] mb-1">
              Details <span className="text-red-600">*</span>
            </label>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => {
                setReportDetails(e.target.value);
                if (reportError) setReportError('');
              }}
              placeholder="Describe what happened (minimum 10 characters)..."
              className={`w-full p-2.5 rounded-lg border text-sm ${
                reportError ? 'border-red-500' : 'border-[#E5E7EB]'
              }`}
            />
            {reportError && (
              <p className="mt-1 text-xs font-medium text-red-700">{reportError}</p>
            )}
          </div>
        </div>
      </ConfirmDialog>
    </div>
  );
};
