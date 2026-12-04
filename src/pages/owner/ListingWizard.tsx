import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Save,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  ANAND_LOCALITIES,
  formatINR,
  IMG_2BHK,
  IMG_3BHK,
  IMG_HERO,
  IMG_PG,
  IMG_ROOM,
  IMG_SHOP,
} from '../../data/mockData';
import { useMarketplace } from '../../context/MarketplaceContext';
import { validateRequired } from '../../utils/validators';
import {
  AnandLocality,
  FurnishingType,
  ListingIntent,
  Property,
  PropertyType,
} from '../../types/marketplace';

interface ListingWizardProps {
  initialProperty?: Property;
  presetPG?: boolean;
  onComplete: (createdOrUpdatedId: string) => void;
  onCancel?: () => void;
}

const WIZARD_STEPS = [
  'Category',
  'Property Details',
  'Location',
  'Photos',
  'Amenities & Rules',
  'Pricing',
  'Verification',
  'Review & Submit',
];

const AMENITY_CHOICES = [
  'Wi-Fi Ready',
  'AC in Master Bedroom',
  'RO Water',
  'Reserved Parking',
  '24x7 Water',
  'Modular Kitchen',
  'CCTV Security',
  'Power Backup',
  '3 Meals Included',
  'Study Table & Chair',
];

const SAMPLE_GALLERY = [
  { label: 'Furnished Living Room', url: IMG_2BHK },
  { label: '3 BHK Balcony Suite', url: IMG_3BHK },
  { label: 'Student Single Room', url: IMG_ROOM },
  { label: 'Twin Sharing PG', url: IMG_PG },
  { label: 'Residential Courtyard', url: IMG_HERO },
  { label: 'Commercial Shopfront', url: IMG_SHOP },
];

export const ListingWizard: React.FC<ListingWizardProps> = ({
  initialProperty,
  presetPG = false,
  onComplete,
  onCancel,
}) => {
  const { createProperty, updateProperty, pushToast } = useMarketplace();
  const isEditing = Boolean(initialProperty);

  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string>('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const [intent, setIntent] = useState<ListingIntent>(
    initialProperty?.intent || (presetPG ? 'pg' : 'rent')
  );
  const [propertyType, setPropertyType] = useState<PropertyType>(
    initialProperty?.propertyType || (presetPG ? 'PG / Hostel' : 'Apartment')
  );
  const [title, setTitle] = useState(initialProperty?.title || '');
  const [bedrooms, setBedrooms] = useState(initialProperty?.bedrooms ?? 2);
  const [bathrooms, setBathrooms] = useState(initialProperty?.bathrooms ?? 2);
  const [areaSqFt, setAreaSqFt] = useState(initialProperty?.areaSqFt ?? 980);
  const [furnishing, setFurnishing] = useState<FurnishingType>(
    initialProperty?.furnishing || 'Furnished'
  );
  const [floorInfo, setFloorInfo] = useState(
    initialProperty?.floorInfo || '2nd of 4 floors'
  );
  const [description, setDescription] = useState(initialProperty?.description || '');

  const [locality, setLocality] = useState<AnandLocality>(
    initialProperty?.locality || 'Vallabh Vidyanagar'
  );
  const [address, setAddress] = useState(initialProperty?.address || '');
  const [landmark, setLandmark] = useState(initialProperty?.landmark || '');

  const [images, setImages] = useState<string[]>(
    initialProperty?.images || [presetPG ? IMG_PG : IMG_2BHK]
  );

  const [amenities, setAmenities] = useState<string[]>(
    initialProperty?.amenities || ['Wi-Fi Ready', 'RO Water', '24x7 Water']
  );
  const [preferredTenants, setPreferredTenants] = useState(
    initialProperty?.preferredTenants || 'Students / Families'
  );
  const [rulesText, setRulesText] = useState(
    initialProperty?.houseRules.join('\n') ||
      'Strictly Zero Brokerage\n11-month standard agreement'
  );
  const [studentFriendly, setStudentFriendly] = useState(
    initialProperty?.studentFriendly ?? true
  );

  const [price, setPrice] = useState(initialProperty?.price ?? (presetPG ? 6000 : 12000));
  const [deposit, setDeposit] = useState(initialProperty?.deposit ?? (presetPG ? 6000 : 24000));
  const [availableFrom, setAvailableFrom] = useState(
    initialProperty?.availableFrom || 'Immediate'
  );

  const [docUploaded, setDocUploaded] = useState('MGVCL Electricity Bill (Matched)');
  const [noBrokerDeclaration, setNoBrokerDeclaration] = useState(true);

  const validateStep = (targetStep: number): boolean => {
    setErrors('');
    if (targetStep === 0) {
      if (!intent || !propertyType) {
        setErrors('Please choose a listing category and property type.');
        return false;
      }
    }
    if (targetStep === 1) {
      const titleErr = validateRequired(title, 'Listing Headline', 6);
      if (titleErr) {
        setErrors(titleErr);
        return false;
      }
      if (!Number.isFinite(bedrooms) || bedrooms < 0 || bedrooms > 10) {
        setErrors('Bedrooms must be a valid number between 0 and 10.');
        return false;
      }
      if (!Number.isFinite(bathrooms) || bathrooms < 1 || bathrooms > 10) {
        setErrors('Bathrooms must be a valid number between 1 and 10.');
        return false;
      }
      if (!Number.isFinite(areaSqFt) || areaSqFt < 50 || areaSqFt > 50000) {
        setErrors('Carpet area must be between 50 and 50,000 sq.ft.');
        return false;
      }
      const floorErr = validateRequired(floorInfo, 'Floor & Building Info', 2);
      if (floorErr) {
        setErrors(floorErr);
        return false;
      }
      const descErr = validateRequired(description, 'Property Description', 15);
      if (descErr) {
        setErrors(descErr);
        return false;
      }
    }
    if (targetStep === 2) {
      const addrErr = validateRequired(address, 'Complete Address', 5);
      if (addrErr) {
        setErrors(addrErr);
        return false;
      }
      const landmarkErr = validateRequired(landmark, 'Nearby Landmark', 3);
      if (landmarkErr) {
        setErrors(landmarkErr);
        return false;
      }
    }
    if (targetStep === 3 && images.length === 0) {
      setErrors('Please attach at least one property photo.');
      return false;
    }
    if (targetStep === 4) {
      const tenantErr = validateRequired(preferredTenants, 'Preferred Tenants / Buyers', 2);
      if (tenantErr) {
        setErrors(tenantErr);
        return false;
      }
      const parsedRules = rulesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parsedRules.length === 0) {
        setErrors('Please include at least one house rule or zero-brokerage term.');
        return false;
      }
    }
    if (targetStep === 5) {
      if (!Number.isFinite(price) || price < 1000) {
        setErrors(
          intent === 'buy'
            ? 'Please enter a valid sale price (at least ₹1,000).'
            : 'Please enter a valid monthly rent (at least ₹1,000).'
        );
        return false;
      }
      if (intent !== 'buy' && (!Number.isFinite(deposit) || deposit < 0)) {
        setErrors('Security deposit cannot be negative.');
        return false;
      }
      const availErr = validateRequired(availableFrom, 'Available From', 2);
      if (availErr) {
        setErrors(availErr);
        return false;
      }
    }
    if (targetStep === 6) {
      if (!docUploaded) {
        setErrors('Please select an ownership proof document.');
        return false;
      }
      if (!noBrokerDeclaration) {
        setErrors('You must accept the No-Broker Direct Owner declaration.');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(WIZARD_STEPS.length - 1, s + 1));
  };

  const handleMockUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const urls = Array.from(files).map((f) => URL.createObjectURL(f));
    setImages((prev) => [...prev, ...urls]);
    pushToast(`${files.length} photo(s) added to preview`);
  };

  const buildPayload = (status: 'Draft' | 'Pending'): Omit<Property, 'id' | 'createdAt' | 'viewsCount' | 'zeroBrokerage'> => ({
    title: title.trim() || `${propertyType} in ${locality}`,
    intent,
    propertyType,
    locality,
    address: address.trim() || `${locality}, Anand, Gujarat`,
    landmark: landmark.trim() || `Near ${locality} Main Circle`,
    price: Number(price),
    deposit: intent === 'buy' ? 0 : Number(deposit),
    priceUnit: intent === 'buy' ? 'total' : 'month',
    bedrooms: Number(bedrooms),
    bathrooms: Number(bathrooms),
    areaSqFt: Number(areaSqFt),
    furnishing,
    floorInfo,
    preferredTenants,
    availableFrom,
    amenities,
    houseRules: rulesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean),
    description:
      description.trim() ||
      `Direct owner ${propertyType} available in ${locality}, Anand with zero brokerage.`,
    images,
    ownerId: initialProperty?.ownerId || 'OWN-201',
    ownerName: initialProperty?.ownerName || 'Rameshbhai Patel',
    ownerPhoneMasked: initialProperty?.ownerPhoneMasked || '+91 98250 ••418',
    verificationLevel: docUploaded ? 'L2' : 'L1',
    approvalStatus: status,
    studentFriendly,
    pgOptions:
      intent === 'pg'
        ? initialProperty?.pgOptions || [
            {
              label: 'Double Sharing',
              bedsAvailable: 4,
              totalBeds: 10,
              monthlyRent: Number(price),
              mealsIncluded: amenities.includes('3 Meals Included'),
            },
          ]
        : undefined,
  });

  const handleFinish = (status: 'Draft' | 'Pending') => {
    if (status === 'Pending') {
      for (let s = 0; s <= 6; s++) {
        if (!validateStep(s)) {
          setStep(s);
          return;
        }
      }
    } else if (!Number.isFinite(price) || price < 0 || !Number.isFinite(areaSqFt) || areaSqFt < 0) {
      setErrors('Numeric fields cannot be negative when saving a draft.');
      return;
    }
    const payload = buildPayload(status);
    if (isEditing && initialProperty) {
      updateProperty(initialProperty.id, payload);
      onComplete(initialProperty.id);
    } else {
      const created = createProperty(payload);
      if (!created) return;
      setSubmittedId(created.id);
      if (status === 'Draft') {
        onComplete(created.id);
      }
    }
  };

  if (submittedId) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-8 text-center max-w-xl mx-auto">
        <CheckCircle2 className="w-11 h-11 sm:w-12 sm:h-12 text-[#F26522] mx-auto" />
        <h1 className="mt-4 font-display text-xl sm:text-2xl font-bold text-[#111111]">
          Listing {submittedId} Submitted!
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#6B7280]">
          Your property is now in <strong>My Listings</strong> with <strong>Pending</strong> status and has been queued in the <strong>Admin Console → Listing Moderation</strong>. Once approved by Admin, it automatically appears in public search!
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onComplete(submittedId)}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold"
          >
            View in My Listings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-[#E5E7EB]">
        <div className="min-w-0">
          <span className="text-xs font-semibold text-[#F26522]">
            Step {step + 1} of {WIZARD_STEPS.length} · {WIZARD_STEPS[step]}
          </span>
          <h1 className="font-display text-lg sm:text-2xl font-bold text-[#111111]">
            {isEditing ? `Edit Listing ${initialProperty?.id}` : 'Add New Zero-Broker Property'}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleFinish('Draft')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#111111] hover:bg-[#F7F7F5]"
          >
            <Save className="w-3.5 h-3.5" />
            Save Draft
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-2 rounded-lg text-xs font-medium text-[#6B7280] hover:text-[#111111]"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 sm:mt-5 grid grid-cols-2 min-[380px]:grid-cols-4 sm:grid-cols-8 gap-1.5">
        {WIZARD_STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => idx <= step && setStep(idx)}
            className={`text-left p-2 rounded-lg border text-[11px] font-medium transition-colors ${
              idx === step
                ? 'border-[#F26522] bg-[#F26522] text-white'
                : idx < step
                ? 'border-[#FBD5BF] bg-[#FFF3EC] text-[#C2410C]'
                : 'border-[#E5E7EB] bg-[#F7F7F5] text-[#6B7280]'
            }`}
          >
            <div className="font-mono">0{idx + 1}</div>
            <div className="truncate">{label}</div>
          </button>
        ))}
      </div>

      {errors && (
        <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-800">
          {errors}
        </div>
      )}

      <div className="mt-5 sm:mt-6 space-y-5">
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280] mb-2">
                Phase 1 Live Categories (Anand)
              </label>
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                {(
                  [
                    { intent: 'rent', type: 'Apartment', label: 'Rent Flat / House' },
                    { intent: 'buy', type: 'Apartment', label: 'Sell Flat / House' },
                    { intent: 'room', type: 'Single Room', label: 'Single Room' },
                    { intent: 'pg', type: 'PG / Hostel', label: 'PG / Student Hostel' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setIntent(opt.intent);
                      setPropertyType(opt.type);
                    }}
                    className={`p-3.5 sm:p-4 rounded-lg border text-left transition-colors ${
                      intent === opt.intent && propertyType === opt.type
                        ? 'border-[#F26522] bg-[#FFF3EC] text-[#111111]'
                        : 'border-[#E5E7EB] hover:border-[#F26522]'
                    }`}
                  >
                    <div className="font-display text-sm font-bold">{opt.label}</div>
                    <div className="text-[11px] text-[#F26522] mt-1 font-medium">Phase 1 Active</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6B7280] mb-2">
                Specific Property Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className="w-full sm:w-80 h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
              >
                <option value="Apartment">Apartment</option>
                <option value="Independent House">Independent House</option>
                <option value="Single Room">Single Room</option>
                <option value="PG / Hostel">PG / Hostel</option>
                <option value="Commercial Shop">Commercial Shop</option>
              </select>
            </div>

            <div className="p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] text-xs text-[#6B7280]">
              <strong>Coming Soon Categories:</strong> Phase 2 (Commercial Office Lease) and Phase 3 (Residential Plots, Land & Farmhouses) will unlock in upcoming expansion phases.
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Listing Headline
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., 2 BHK Furnished Flat near BVM Engineering College"
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Bedrooms</label>
                <input
                  type="number"
                  min={0}
                  max={6}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Bathrooms</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Area (sq.ft)
                </label>
                <input
                  type="number"
                  min={100}
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">Furnishing</label>
                <select
                  value={furnishing}
                  onChange={(e) => setFurnishing(e.target.value as FurnishingType)}
                  className="w-full h-10 px-2.5 rounded-lg border border-[#E5E7EB] text-sm bg-white"
                >
                  <option value="Furnished">Furnished</option>
                  <option value="Semi-Furnished">Semi-Furnished</option>
                  <option value="Unfurnished">Unfurnished</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Floor & Building Info
              </label>
              <input
                value={floorInfo}
                onChange={(e) => setFloorInfo(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Property Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe sunlight, society environment, water supply, and furniture..."
                className="w-full p-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  City & State
                </label>
                <input
                  disabled
                  value="Anand, Gujarat"
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] bg-[#F7F7F5] text-sm text-[#6B7280]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Anand Locality
                </label>
                <select
                  value={locality}
                  onChange={(e) => setLocality(e.target.value as AnandLocality)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
                >
                  {ANAND_LOCALITIES.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Complete Address (Society / Flat No. / Road)
              </label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g., 204, Radhe Residency, Mota Bazaar Road, Vallabh Vidyanagar"
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Nearest Campus or Landmark
              </label>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                placeholder="e.g., 400m from Sardar Patel University Gate"
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="p-4 sm:p-5 rounded-lg border border-dashed border-[#F26522] bg-[#FFF3EC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <ImagePlus className="w-6 h-6 text-[#F26522] shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-[#111111]">
                    Upload Property Photos (Mock Preview)
                  </div>
                  <div className="text-xs text-[#6B7280]">
                    Choose files from your device or click preset Anand room photos below.
                  </div>
                </div>
              </div>
              <label className="cursor-pointer px-4 py-2 rounded-lg bg-[#F26522] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0">
                <Upload className="w-3.5 h-3.5" />
                Choose Files
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleMockUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#6B7280] mb-2">
                Quick-Add Demo Interior Photos
              </div>
              <div className="grid grid-cols-2 min-[400px]:grid-cols-3 sm:grid-cols-6 gap-2.5">
                {SAMPLE_GALLERY.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      setImages((prev) =>
                        prev.includes(item.url) ? prev : [...prev, item.url]
                      )
                    }
                    className="text-left group"
                  >
                    <img
                      src={item.url}
                      alt={item.label}
                      className="w-full aspect-[4/3] object-cover rounded-lg border border-[#E5E7EB] group-hover:border-[#F26522]"
                    />
                    <span className="block mt-1 text-[11px] text-[#6B7280] truncate">
                      + {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#111111] mb-2">
                Selected Gallery ({images.length})
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((url, idx) => (
                  <div key={`${url}-${idx}`} className="relative rounded-lg overflow-hidden border border-[#E5E7EB]">
                    <img src={url} alt={`Selected ${idx + 1}`} className="w-full aspect-[4/3] object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-black/75 text-white text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#6B7280] mb-2">
                Select Amenities
              </label>
              <div className="grid grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-3 gap-2.5">
                {AMENITY_CHOICES.map((am) => {
                  const checked = amenities.includes(am);
                  return (
                    <label
                      key={am}
                      className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-medium cursor-pointer ${
                        checked
                          ? 'border-[#F26522] bg-[#FFF3EC] text-[#C2410C]'
                          : 'border-[#E5E7EB]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setAmenities((prev) =>
                            checked ? prev.filter((x) => x !== am) : [...prev, am]
                          )
                        }
                        className="accent-[#F26522]"
                      />
                      <span>{am}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Preferred Tenants / Buyers
                </label>
                <input
                  value={preferredTenants}
                  onChange={(e) => setPreferredTenants(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
                />
              </div>
              <label className="flex items-center gap-2.5 pt-5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={studentFriendly}
                  onChange={(e) => setStudentFriendly(e.target.checked)}
                  className="w-4 h-4 accent-[#F26522]"
                />
                <span>Tag as Student-Friendly Listing</span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                House Rules (one per line)
              </label>
              <textarea
                rows={3}
                value={rulesText}
                onChange={(e) => setRulesText(e.target.value)}
                className="w-full p-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                {intent === 'buy' ? 'Total Sale Price (₹)' : 'Monthly Rent (₹)'}
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm tabular-nums"
              />
            </div>
            {intent !== 'buy' && (
              <div>
                <label className="block text-xs font-medium text-[#6B7280] mb-1">
                  Security Deposit (₹)
                </label>
                <input
                  type="number"
                  value={deposit}
                  onChange={(e) => setDeposit(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm tabular-nums"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Available From
              </label>
              <input
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm"
              />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#FFF3EC] border border-[#FBD5BF] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#F26522] shrink-0 mt-0.5" />
              <div className="text-xs text-[#111111]">
                <strong>Demo Ownership Screening:</strong> Submitting ownership proof qualifies your listing for L2 Owner Verification once reviewed in Admin Console. This is a prototype flow and does not perform legal title checks.
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#6B7280] mb-1">
                Select Ownership Proof (Mock Upload)
              </label>
              <select
                value={docUploaded}
                onChange={(e) => setDocUploaded(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E5E7EB] text-sm bg-white"
              >
                <option>MGVCL Electricity Bill (Matched)</option>
                <option>Anand Municipal Property Tax Receipt</option>
                <option>Registered Sale Deed Index II</option>
              </select>
            </div>
            <label className="flex items-start gap-3 p-4 rounded-lg border border-[#E5E7EB] cursor-pointer">
              <input
                type="checkbox"
                checked={noBrokerDeclaration}
                onChange={(e) => setNoBrokerDeclaration(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#F26522]"
              />
              <span className="text-sm text-[#111111]">
                I declare that I am the direct owner / authorized custodian and will charge zero brokerage to seekers.
              </span>
            </label>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#111111]">
              Review Before Submitting
            </h2>
            <div className="p-4 sm:p-5 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 text-sm">
              <div className="min-w-0">
                <div className="text-xs text-[#6B7280]">Headline</div>
                <div className="font-semibold text-[#111111] break-words">{title}</div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[#6B7280]">Price & Locality</div>
                <div className="font-semibold text-[#F26522] tabular-nums">
                  {formatINR(price, intent === 'buy' ? 'total' : 'month')} · {locality}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[#6B7280]">Configuration</div>
                <div>
                  {propertyType} · {bedrooms} BHK · {areaSqFt} sq.ft · {furnishing}
                </div>
              </div>
              <div className="min-w-0">
                <div className="text-xs text-[#6B7280]">Verification Document</div>
                <div>{docUploaded}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 sm:mt-8 pt-4 sm:pt-5 border-t border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2.5 rounded-lg border border-[#E5E7EB] text-sm font-medium disabled:opacity-40 hover:bg-[#F7F7F5]"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        {step < WIZARD_STEPS.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316]"
          >
            Next Step
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleFinish('Pending')}
            className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 rounded-lg bg-[#F26522] text-white text-sm font-semibold hover:bg-[#D95316]"
          >
            <CheckCircle2 className="w-4 h-4" />
            {isEditing ? 'Save Updated Listing' : 'Submit for Verification'}
          </button>
        )}
      </div>
    </div>
  );
};
