import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Flag,
  Heart,
  Lock,
  MapPin,
  Send,
  ShieldCheck,
  Star,
  UserCheck,
} from 'lucide-react';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR, VERIFICATION_LEVEL_INFO } from '../../data/mockData';
import { PropertyCard } from '../../components/common/PropertyCard';
import {
  ConfirmModal,
  PropertyImage,
  VerificationBadge,
} from '../../components/common/UIPrimitives';

export const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    properties,
    savedPropertyIds,
    toggleSaveProperty,
    submitEnquiry,
    bookVisit,
    submitReportOrAppeal,
    reviews,
    pushToast,
  } = useMarketplace();

  const property = properties.find((p) => p.id === id);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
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

  if (!property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-[#111111]">Property Not Found</h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          The listing ID you requested may have been removed or is no longer active.
        </p>
        <Link
          to="/browse"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold"
        >
          Browse Listings
        </Link>
      </div>
    );
  }

  const isSaved = savedPropertyIds.includes(property.id);
  const verificationInfo = VERIFICATION_LEVEL_INFO[property.verificationLevel];
  const propertyReviews = reviews.filter((r) => r.propertyId === property.id);
  const similarProperties = properties
    .filter(
      (p) =>
        p.id !== property.id &&
        p.approvalStatus === 'Approved' &&
        (p.locality === property.locality || p.intent === property.intent)
    )
    .slice(0, 3);

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryMsg.trim()) {
      pushToast('Please enter a short message for the owner', undefined, 'warning');
      return;
    }
    const created = submitEnquiry({
      propertyId: property.id,
      message: enquiryMsg,
      moveInDate,
      occupation,
    });
    if (created) {
      setEnquirySentId(created.id);
    }
  };

  const handleVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    bookVisit({
      propertyId: property.id,
      date: visitDate,
      slot: visitSlot,
    });
    setVisitBooked(true);
  };

  const handleReportSubmit = () => {
    submitReportOrAppeal({
      type: 'Property Report',
      targetId: property.id,
      targetTitle: property.title,
      submittedBy: 'Aarav Joshi (Demo Seeker)',
      reason: reportReason,
      details: reportDetails || 'Submitted from property detail page.',
    });
    setReportOpen(false);
    setReportDetails('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6B7280] hover:text-[#F26522]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to results
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => toggleSaveProperty(property.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-sm font-medium transition-colors ${
              isSaved
                ? 'bg-[#FFF3EC] border-[#F26522] text-[#F26522]'
                : 'bg-white border-[#E5E7EB] text-[#111111] hover:border-[#F26522]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#F26522]' : ''}`} />
            {isSaved ? 'Saved' : 'Save Listing'}
          </button>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5E7EB] bg-white text-sm font-medium text-[#6B7280] hover:text-red-700 hover:border-red-300 transition-colors"
          >
            <Flag className="w-4 h-4" />
            Report Listing
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-3">
            <div className="aspect-[16/10] rounded-lg overflow-hidden bg-[#F7F7F5]">
              <PropertyImage
                src={property.images[activeImageIdx] || property.images[0]}
                alt={`${property.title} photo ${activeImageIdx + 1}`}
                className="w-full h-full"
              />
            </div>
            {property.images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {property.images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImageIdx(i)}
                    className={`aspect-[4/3] rounded-lg overflow-hidden border-2 transition-all ${
                      activeImageIdx === i
                        ? 'border-[#F26522]'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <PropertyImage src={img} alt={`Thumbnail ${i + 1}`} className="w-full h-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280]">
                <span className="font-mono font-semibold text-[#F26522]">{property.id}</span>
                <span aria-hidden="true">·</span>
                <span>{property.propertyType}</span>
                <span aria-hidden="true">·</span>
                <span>Zero Brokerage</span>
                {property.genderPreference && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{property.genderPreference} PG</span>
                  </>
                )}
              </div>
              <VerificationBadge level={property.verificationLevel} showFull />
            </div>

            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#111111]">
              {property.title}
            </h1>

            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#6B7280]">
              <MapPin className="w-4 h-4 text-[#F26522] shrink-0" />
              <span>{property.address}</span>
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-[#E5E7EB]">
              <div>
                <div className="text-xs text-[#6B7280]">
                  {property.priceUnit === 'month' ? 'Monthly Rent' : 'Sale Price'}
                </div>
                <div className="mt-0.5 font-display text-xl font-bold text-[#F26522] tabular-nums">
                  {formatINR(property.price, property.priceUnit)}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Security Deposit</div>
                <div className="mt-0.5 font-display text-base font-semibold text-[#111111] tabular-nums">
                  {property.deposit > 0 ? formatINR(property.deposit) : 'Not Applicable'}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Configuration</div>
                <div className="mt-0.5 font-display text-base font-semibold text-[#111111] tabular-nums">
                  {property.bedrooms > 0 ? `${property.bedrooms} Bed · ` : ''}
                  {property.bathrooms} Bath
                </div>
              </div>
              <div>
                <div className="text-xs text-[#6B7280]">Carpet Area</div>
                <div className="mt-0.5 font-display text-base font-semibold text-[#111111] tabular-nums">
                  {property.areaSqFt} sq.ft
                </div>
              </div>
            </div>

            <div className="mt-5 pt-5 border-t border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-xs text-[#6B7280] block">Furnishing</span>
                <span className="font-medium text-[#111111]">{property.furnishing}</span>
              </div>
              <div>
                <span className="text-xs text-[#6B7280] block">Floor & Building</span>
                <span className="font-medium text-[#111111]">{property.floorInfo}</span>
              </div>
              <div>
                <span className="text-xs text-[#6B7280] block">Available From</span>
                <span className="font-medium text-[#111111]">{property.availableFrom}</span>
              </div>
            </div>
          </div>

          {property.pgOptions && property.pgOptions.length > 0 && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                PG Room Sharing & Bed Availability
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                Live bed count managed directly by the PG owner.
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
            </div>
          )}

          <div className="bg-white border border-[#E5E7EB] rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-display text-lg font-bold text-[#111111]">Property Description</h2>
              <p className="mt-2 text-sm text-[#6B7280] leading-relaxed">{property.description}</p>
            </div>

            <div className="pt-5 border-t border-[#E5E7EB]">
              <h2 className="font-display text-lg font-bold text-[#111111]">Amenities Included</h2>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {property.amenities.map((am) => (
                  <div key={am} className="flex items-center gap-2 text-sm text-[#111111]">
                    <CheckCircle2 className="w-4 h-4 text-[#F26522] shrink-0" />
                    <span>{am}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-5 border-t border-[#E5E7EB]">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                House Rules & Terms
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-[#6B7280]">
                {property.houseRules.map((rule) => (
                  <li key={rule}>· {rule}</li>
                ))}
              </ul>
            </div>

            <div className="pt-5 border-t border-[#E5E7EB]">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Location & Campus Proximity
              </h2>
              <div className="mt-3 p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold text-[#111111]">
                    {property.locality}, Anand, Gujarat
                  </div>
                  <div className="text-xs text-[#6B7280] mt-0.5">{property.landmark}</div>
                </div>
                <span className="text-xs font-semibold text-[#F26522]">
                  Preferred: {property.preferredTenants}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#FFF3EC] border border-[#FBD5BF] rounded-xl p-6">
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
              Prototype Note: {verificationInfo.demoNote} Always inspect original ownership documents before paying any deposit.
            </p>
          </div>

          {propertyReviews.length > 0 && (
            <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
              <h2 className="font-display text-lg font-bold text-[#111111]">
                Resident Reviews ({propertyReviews.length})
              </h2>
              <div className="mt-4 space-y-4">
                {propertyReviews.map((rev) => (
                  <div key={rev.id} className="pb-4 border-b border-[#E5E7EB] last:border-b-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#111111]">{rev.authorName}</span>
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
            </div>
          )}
        </div>

        {/* Sticky Owner Contact Module */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-[#FFF3EC] text-[#F26522] flex items-center justify-center font-display font-bold">
                  {property.ownerName.charAt(0)}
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
                Masked Contact
              </span>
              <span className="font-mono font-medium text-[#111111]">
                {property.ownerPhoneMasked}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F7F7F5]">
              <button
                type="button"
                onClick={() => setActiveTab('enquiry')}
                className={`py-2 rounded-md text-xs font-semibold transition-colors ${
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
                className={`py-2 rounded-md text-xs font-semibold transition-colors ${
                  activeTab === 'visit'
                    ? 'bg-white text-[#F26522] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#111111]'
                }`}
              >
                Book Visit
              </button>
            </div>

            {activeTab === 'enquiry' ? (
              <form onSubmit={handleEnquirySubmit} className="mt-4 space-y-3.5">
                {enquirySentId ? (
                  <div className="p-4 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] text-sm">
                    <div className="font-semibold text-[#111111]">
                      Enquiry {enquirySentId} Sent!
                    </div>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      Visible in your Seeker Portal (My Requests & Chats) and in {property.ownerName}&apos;s Owner Lead Inbox.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <Link
                        to="/seeker"
                        className="px-3 py-1.5 rounded-lg bg-[#F26522] text-white text-xs font-semibold"
                      >
                        View in Seeker Portal
                      </Link>
                      <button
                        type="button"
                        onClick={() => setEnquirySentId(null)}
                        className="px-3 py-1.5 rounded-lg bg-white border border-[#E5E7EB] text-xs font-medium"
                      >
                        Send Another
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#6B7280] mb-1">
                        Expected Move-in Date
                      </label>
                      <input
                        type="date"
                        value={moveInDate}
                        onChange={(e) => setMoveInDate(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6B7280] mb-1">
                        Your Profile (Student / Family / Profession)
                      </label>
                      <input
                        type="text"
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6B7280] mb-1">
                        Message to Owner
                      </label>
                      <textarea
                        rows={3}
                        value={enquiryMsg}
                        onChange={(e) => setEnquiryMsg(e.target.value)}
                        className="w-full p-3 rounded-lg border border-[#E5E7EB] text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      Send Zero-Brokerage Enquiry
                    </button>
                  </>
                )}
              </form>
            ) : (
              <form onSubmit={handleVisitSubmit} className="mt-4 space-y-3.5">
                {visitBooked ? (
                  <div className="p-4 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] text-sm">
                    <div className="font-semibold text-[#111111]">Visit Request Recorded</div>
                    <p className="mt-1 text-xs text-[#6B7280]">
                      Slot: {visitDate} ({visitSlot}). Track confirmation inside Seeker Upcoming Visits or Owner Visit Slots.
                    </p>
                    <Link
                      to="/seeker"
                      className="mt-3 inline-block px-3 py-1.5 rounded-lg bg-[#F26522] text-white text-xs font-semibold"
                    >
                      Open Upcoming Visits
                    </Link>
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-medium text-[#6B7280] mb-1">
                        Preferred Visit Date
                      </label>
                      <input
                        type="date"
                        value={visitDate}
                        onChange={(e) => setVisitDate(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#6B7280] mb-1">
                        Time Slot
                      </label>
                      <select
                        value={visitSlot}
                        onChange={(e) => setVisitSlot(e.target.value)}
                        className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
                      >
                        <option>10:30 AM – 11:00 AM</option>
                        <option>11:30 AM – 12:00 PM</option>
                        <option>04:00 PM – 04:30 PM</option>
                        <option>05:00 PM – 05:30 PM</option>
                        <option>06:00 PM – 06:30 PM</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full h-11 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316] transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <Calendar className="w-4 h-4" />
                      Request Property Visit
                    </button>
                  </>
                )}
              </form>
            )}

            <p className="mt-4 text-[11px] text-[#6B7280] text-center">
              Strictly No-Broker Platform · Never pay advance fees before inspecting the property.
            </p>
          </div>
        </aside>
      </div>

      {similarProperties.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#E5E7EB]">
          <h2 className="font-display text-2xl font-bold text-[#111111] mb-6">
            Similar Verified Properties in Anand
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarProperties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>
      )}

      <ConfirmModal
        open={reportOpen}
        title={`Report ${property.id}`}
        description="Help keep ZERO BROKER PROPERTY strictly broker-free and accurate. Reports are reviewed in the Admin Trust & Safety queue."
        confirmLabel="Submit Report"
        tone="danger"
        onConfirm={handleReportSubmit}
        onCancel={() => setReportOpen(false)}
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
            <label className="block text-xs font-medium text-[#6B7280] mb-1">Details</label>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Describe what happened..."
              className="w-full p-2.5 rounded-lg border border-[#E5E7EB] text-sm"
            />
          </div>
        </div>
      </ConfirmModal>
    </div>
  );
};
