export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const UPPERCASE_REGEX = /[A-Z]/;
export const LOWERCASE_REGEX = /[a-z]/;
export const NUMBER_REGEX = /\d/;
export const SPECIAL_CHAR_REGEX = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]/;
export const TEN_DIGIT_MOBILE_REGEX = /^\d{10}$/;

export const VALID_ANAND_LOCALITIES = [
  'Vallabh Vidyanagar',
  'V V Nagar',
  'Bakrol',
  'Karamsad',
  'Sardar Ganj',
  'Anand Town',
  'Vidyanagar Road',
  'Lambhvel Road',
] as const;

export const VALID_LISTING_INTENTS = ['buy', 'rent', 'room', 'pg'] as const;
export const VALID_PROPERTY_TYPES = [
  'Apartment',
  'Independent House',
  'Single Room',
  'PG / Hostel',
  'Commercial Shop',
] as const;
export const VALID_FURNISHING_TYPES = [
  'Furnished',
  'Semi-Furnished',
  'Unfurnished',
] as const;

export interface PasswordChecks {
  minLength: boolean;
  hasUppercase: boolean;
  hasSpecialChar: boolean;
  hasNumber: boolean;
  hasLowercase: boolean;
}

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
  barColorClass: string;
  textColorClass: string;
  percent: number;
  checks: PasswordChecks;
}

export interface ValidationOutcome {
  valid: boolean;
  error?: string;
  fieldErrors: Record<string, string>;
}

function failValidation(fieldErrors: Record<string, string>): ValidationOutcome {
  const firstError = Object.values(fieldErrors)[0] || 'Invalid input data.';
  return { valid: false, error: firstError, fieldErrors };
}

function okValidation(): ValidationOutcome {
  return { valid: true, fieldErrors: {} };
}

export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== 'string') return '';
  // Strip ASCII control chars except newline/tab where needed, then trim
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export function sanitizeDigitsOnly(value: string, maxLength = 10): string {
  return String(value ?? '').replace(/\D/g, '').slice(0, maxLength);
}

export function normalizeIndianMobile10(value: unknown): string {
  if (typeof value !== 'string') return '';
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  if (trimmed.startsWith('blob:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateRequired(
  value: unknown,
  fieldLabel: string,
  minLength = 1,
  maxLength = 1000
): string | null {
  if (typeof value !== 'string') {
    return `${fieldLabel} must be valid text.`;
  }
  const trimmed = sanitizeText(value, maxLength + 50);
  if (!trimmed) {
    return `${fieldLabel} cannot be empty.`;
  }
  if (minLength > 1 && trimmed.length < minLength) {
    return `${fieldLabel} must be at least ${minLength} characters long.`;
  }
  if (trimmed.length > maxLength) {
    return `${fieldLabel} cannot exceed ${maxLength} characters.`;
  }
  return null;
}

export function validateEmail(email: unknown): string | null {
  if (typeof email !== 'string') {
    return 'Email address must be a valid string.';
  }
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email address is required.';
  }
  if (trimmed.length > 160 || !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g., name@example.com).';
  }
  return null;
}

export function validateOptionalEmail(email: unknown): string | null {
  if (email === undefined || email === null) return null;
  if (typeof email !== 'string') {
    return 'Email address must be a valid string.';
  }
  const trimmed = email.trim();
  if (!trimmed) return null;
  if (trimmed.length > 160 || !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g., name@example.com).';
  }
  return null;
}

export function validateMobileNumber(phone: unknown): string | null {
  if (typeof phone !== 'string') {
    return 'Mobile number is required.';
  }
  const trimmed = phone.trim();
  if (!trimmed) {
    return 'Mobile number is required.';
  }
  if (/[^0-9]/.test(trimmed)) {
    return 'Mobile number must contain numbers only (no letters or special characters).';
  }
  if (!TEN_DIGIT_MOBILE_REGEX.test(trimmed)) {
    return 'Mobile number must be exactly 10 digits.';
  }
  return null;
}

export function validateEmailOrPhone(value: unknown): string | null {
  if (typeof value !== 'string') {
    return 'Please enter your email address or 10-digit mobile number.';
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return 'Please enter your email address or 10-digit mobile number.';
  }
  if (trimmed.length <= 160 && EMAIL_REGEX.test(trimmed)) return null;
  const digits = trimmed.replace(/[\s+\-()]/g, '').replace(/^91(?=\d{10}$)/, '');
  if (TEN_DIGIT_MOBILE_REGEX.test(digits)) return null;
  return 'Enter a valid email address or 10-digit mobile number.';
}

export function checkPasswordRules(password: string): PasswordChecks {
  return {
    minLength: password.length >= 6,
    hasUppercase: UPPERCASE_REGEX.test(password),
    hasSpecialChar: SPECIAL_CHAR_REGEX.test(password),
    hasNumber: NUMBER_REGEX.test(password),
    hasLowercase: LOWERCASE_REGEX.test(password),
  };
}

export function validatePassword(password: unknown): string | null {
  if (typeof password !== 'string' || !password) {
    return 'Password is required.';
  }
  if (password.length > 128) {
    return 'Password cannot exceed 128 characters.';
  }
  const checks = checkPasswordRules(password);
  if (!checks.minLength) {
    return 'Password must be at least 6 characters long.';
  }
  if (!checks.hasUppercase) {
    return 'Password must include at least one capital letter (A–Z).';
  }
  if (!checks.hasSpecialChar) {
    return 'Password must include at least one special character (e.g., @, #, $, !).';
  }
  return null;
}

export function getPasswordStrength(password: string): PasswordStrengthResult {
  const checks = checkPasswordRules(password);
  if (!password) {
    return {
      score: 0,
      label: 'Too Weak',
      barColorClass: 'bg-[#E5E7EB]',
      textColorClass: 'text-[#6B7280]',
      percent: 0,
      checks,
    };
  }

  let points = 0;
  if (checks.minLength) points += 1;
  if (checks.hasUppercase) points += 1;
  if (checks.hasSpecialChar) points += 1;
  if (checks.hasNumber || password.length >= 8) points += 1;

  if (points <= 1) {
    return {
      score: 1,
      label: 'Weak',
      barColorClass: 'bg-red-600',
      textColorClass: 'text-red-700',
      percent: 25,
      checks,
    };
  }
  if (points === 2) {
    return {
      score: 2,
      label: 'Fair',
      barColorClass: 'bg-amber-500',
      textColorClass: 'text-amber-700',
      percent: 50,
      checks,
    };
  }
  if (points === 3) {
    return {
      score: 3,
      label: 'Good',
      barColorClass: 'bg-[#F26522]',
      textColorClass: 'text-[#F26522]',
      percent: 75,
      checks,
    };
  }
  return {
    score: 4,
    label: 'Strong',
    barColorClass: 'bg-emerald-600',
    textColorClass: 'text-emerald-700',
    percent: 100,
    checks,
  };
}

export function validateMobileOtp(otp: unknown): string | null {
  if (typeof otp !== 'string') {
    return 'Please enter the 6-digit mobile verification OTP.';
  }
  const trimmed = otp.trim();
  if (!trimmed) {
    return 'Please enter the 6-digit mobile verification OTP.';
  }
  if (!/^\d{6}$/.test(trimmed)) {
    return 'OTP must be a 6-digit numeric code.';
  }
  return null;
}

export const validateEmailOtp = validateMobileOtp;

export function validateDateNotPast(dateStr: unknown, label = 'Date'): string | null {
  if (typeof dateStr !== 'string' || !dateStr) {
    return `${label} is required.`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return `${label} must be in YYYY-MM-DD format.`;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const chosen = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(chosen.getTime())) {
    return `Please select a valid ${label.toLowerCase()}.`;
  }
  if (chosen < today) {
    return `${label} cannot be in the past.`;
  }
  return null;
}

export function validateNumberRange(
  value: unknown,
  label: string,
  min: number,
  max: number
): string | null {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || Number.isNaN(num)) {
    return `${label} must be a valid number.`;
  }
  if (num < min || num > max) {
    return `${label} must be between ${min} and ${max}.`;
  }
  return null;
}

// ============================================================
// Full-Stack Payload Validators (Shared by Client, Context & Server)
// ============================================================

export function validateLoginPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid login payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  if (typeof data.phone !== 'string' || !data.phone.trim()) {
    fieldErrors.phone = 'Mobile number is required.';
  } else if (/[a-zA-Z]/.test(data.phone)) {
    fieldErrors.phone = 'Mobile number must contain numbers only (no letters or special characters).';
  } else {
    const phoneErr = validateMobileNumber(normalizeIndianMobile10(data.phone));
    if (phoneErr) fieldErrors.phone = phoneErr;
  }

  const passErr = validatePassword(data.password);
  if (passErr) fieldErrors.password = passErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateRegisterPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid registration payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const nameErr = validateRequired(data.name, 'Full Name', 2, 100);
  if (nameErr) fieldErrors.name = nameErr;

  const emailErr = validateOptionalEmail(data.email);
  if (emailErr) fieldErrors.email = emailErr;

  const phoneErr = validateMobileNumber(normalizeIndianMobile10(data.phone));
  if (phoneErr) fieldErrors.phone = phoneErr;

  const passErr = validatePassword(data.password);
  if (passErr) fieldErrors.password = passErr;

  if (data.role !== 'seeker' && data.role !== 'owner') {
    fieldErrors.role = 'Role must be either Seeker or Owner.';
  }

  if (
    typeof data.locality !== 'string' ||
    !(VALID_ANAND_LOCALITIES as readonly string[]).includes(data.locality)
  ) {
    fieldErrors.locality = 'Please select a supported Anand locality.';
  }

  if (data.ageConfirmed !== true) {
    fieldErrors.ageConfirmed = 'You must confirm that you are 18 years or older.';
  }
  if (data.consentAccepted !== true) {
    fieldErrors.consentAccepted = 'You must accept the Zero-Brokerage Policy and Terms.';
  }

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validatePropertyPayload(
  body: unknown,
  opts: { isDraft?: boolean } = {}
): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid property listing payload.' });
  }
  const data = body as Record<string, unknown>;
  const isDraft = Boolean(opts.isDraft || data.approvalStatus === 'Draft');
  const fieldErrors: Record<string, string> = {};

  if (
    typeof data.intent !== 'string' ||
    !(VALID_LISTING_INTENTS as readonly string[]).includes(data.intent)
  ) {
    fieldErrors.intent = 'Invalid listing intent.';
  }

  if (
    typeof data.propertyType !== 'string' ||
    !(VALID_PROPERTY_TYPES as readonly string[]).includes(data.propertyType)
  ) {
    fieldErrors.propertyType = 'Invalid property type.';
  }

  if (
    typeof data.locality !== 'string' ||
    !(VALID_ANAND_LOCALITIES as readonly string[]).includes(data.locality)
  ) {
    fieldErrors.locality = 'Please choose a valid Anand locality.';
  }

  if (
    typeof data.furnishing !== 'string' ||
    !(VALID_FURNISHING_TYPES as readonly string[]).includes(data.furnishing)
  ) {
    fieldErrors.furnishing = 'Invalid furnishing option.';
  }

  const bedErr = validateNumberRange(data.bedrooms, 'Bedrooms', 0, 10);
  if (bedErr) fieldErrors.bedrooms = bedErr;

  const bathErr = validateNumberRange(data.bathrooms, 'Bathrooms', 0, 10);
  if (bathErr) fieldErrors.bathrooms = bathErr;

  const areaErr = validateNumberRange(data.areaSqFt, 'Carpet Area', isDraft ? 0 : 50, 50000);
  if (areaErr) fieldErrors.areaSqFt = areaErr;

  const priceErr = validateNumberRange(
    data.price,
    data.intent === 'buy' ? 'Sale Price' : 'Monthly Rent',
    isDraft ? 0 : 1000,
    500000000
  );
  if (priceErr) fieldErrors.price = priceErr;

  const depositErr = validateNumberRange(data.deposit ?? 0, 'Security Deposit', 0, 50000000);
  if (depositErr) fieldErrors.deposit = depositErr;

  if (!isDraft) {
    const titleErr = validateRequired(data.title, 'Listing Headline', 6, 160);
    if (titleErr) fieldErrors.title = titleErr;

    const descErr = validateRequired(data.description, 'Property Description', 15, 2500);
    if (descErr) fieldErrors.description = descErr;

    const addrErr = validateRequired(data.address, 'Complete Address', 5, 260);
    if (addrErr) fieldErrors.address = addrErr;

    const landErr = validateRequired(data.landmark, 'Nearby Landmark', 3, 180);
    if (landErr) fieldErrors.landmark = landErr;

    const floorErr = validateRequired(data.floorInfo, 'Floor & Building Info', 2, 100);
    if (floorErr) fieldErrors.floorInfo = floorErr;

    const tenantErr = validateRequired(data.preferredTenants, 'Preferred Tenants / Buyers', 2, 120);
    if (tenantErr) fieldErrors.preferredTenants = tenantErr;

    const availErr = validateRequired(data.availableFrom, 'Available From', 2, 80);
    if (availErr) fieldErrors.availableFrom = availErr;

    if (!Array.isArray(data.images) || data.images.length === 0) {
      fieldErrors.images = 'At least one property photo is required.';
    } else if (!data.images.every(isSafeImageUrl)) {
      fieldErrors.images = 'One or more property photo URLs are invalid or unsafe.';
    }

    if (!Array.isArray(data.houseRules) || data.houseRules.length === 0) {
      fieldErrors.houseRules = 'At least one house rule or zero-brokerage term is required.';
    }
  } else if (Array.isArray(data.images) && !data.images.every(isSafeImageUrl)) {
    fieldErrors.images = 'One or more property photo URLs are invalid or unsafe.';
  }

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateEnquiryPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid enquiry payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const propErr = validateRequired(data.propertyId, 'Property ID', 3, 40);
  if (propErr) fieldErrors.propertyId = propErr;

  const dateErr = validateDateNotPast(data.moveInDate, 'Expected move-in date');
  if (dateErr) fieldErrors.moveInDate = dateErr;

  const occErr = validateRequired(data.occupation, 'Profile / Occupation', 3, 120);
  if (occErr) fieldErrors.occupation = occErr;

  const msgErr = validateRequired(data.message, 'Message to owner', 10, 1000);
  if (msgErr) fieldErrors.message = msgErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateVisitPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid visit payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const propErr = validateRequired(data.propertyId, 'Property ID', 3, 40);
  if (propErr) fieldErrors.propertyId = propErr;

  const dateErr = validateDateNotPast(data.date, 'Preferred visit date');
  if (dateErr) fieldErrors.date = dateErr;

  const slotErr = validateRequired(data.slot, 'Time slot', 3, 60);
  if (slotErr) fieldErrors.slot = slotErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateChatMessagePayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ text: 'Invalid message payload.' });
  }
  const data = body as Record<string, unknown>;
  const textErr = validateRequired(data.text, 'Message', 1, 1000);
  return textErr ? failValidation({ text: textErr }) : okValidation();
}

export function validateRoommateProfilePayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid roommate profile payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const nameErr = validateRequired(data.name, 'Full Name', 2, 100);
  if (nameErr) fieldErrors.name = nameErr;

  const instErr = validateRequired(data.institutionOrCompany, 'College / Workplace', 2, 140);
  if (instErr) fieldErrors.institutionOrCompany = instErr;

  const budgetErr = validateNumberRange(data.budgetMax, 'Max Monthly Share', 1500, 50000);
  if (budgetErr) fieldErrors.budgetMax = budgetErr;

  const bioErr = validateRequired(data.bio, 'About & Preferences', 10, 800);
  if (bioErr) fieldErrors.bio = bioErr;

  if (
    !Array.isArray(data.preferredLocalities) ||
    data.preferredLocalities.length === 0 ||
    !data.preferredLocalities.every(
      (loc) => typeof loc === 'string' && (VALID_ANAND_LOCALITIES as readonly string[]).includes(loc)
    )
  ) {
    fieldErrors.preferredLocalities = 'Please select a valid Anand locality.';
  }

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateReviewPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid review payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const propErr = validateRequired(data.propertyId, 'Property ID', 3, 40);
  if (propErr) fieldErrors.propertyId = propErr;

  const ratingErr = validateNumberRange(data.rating, 'Rating', 1, 5);
  if (ratingErr) fieldErrors.rating = ratingErr;

  const commentErr = validateRequired(data.comment, 'Review comment', 10, 1000);
  if (commentErr) fieldErrors.comment = commentErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateTicketPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid support ticket payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const catErr = validateRequired(data.category, 'Category', 2, 80);
  if (catErr) fieldErrors.category = catErr;

  const subErr = validateRequired(data.subject, 'Subject', 5, 160);
  if (subErr) fieldErrors.subject = subErr;

  const descErr = validateRequired(data.description, 'Description', 10, 1500);
  if (descErr) fieldErrors.description = descErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateReportPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid report payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const targetErr = validateRequired(data.targetId, 'Listing', 3, 60);
  if (targetErr) fieldErrors.targetId = targetErr;

  const reasonErr = validateRequired(data.reason, 'Reason', 3, 120);
  if (reasonErr) fieldErrors.reason = reasonErr;

  const detailsErr = validateRequired(data.details, 'Report details', 10, 1200);
  if (detailsErr) fieldErrors.details = detailsErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateContactPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid contact payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const nameErr = validateRequired(data.name, 'Your Name', 2, 100);
  if (nameErr) fieldErrors.name = nameErr;

  const contactErr = validateEmailOrPhone(data.emailOrPhone);
  if (contactErr) fieldErrors.emailOrPhone = contactErr;

  const msgErr = validateRequired(data.message, 'Message', 10, 1500);
  if (msgErr) fieldErrors.message = msgErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateAppealPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid appeal payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  const phoneErr = validateMobileNumber(data.phone);
  if (phoneErr) fieldErrors.phone = phoneErr;

  const detailsErr = validateRequired(data.details, 'Appeal explanation', 15, 1200);
  if (detailsErr) fieldErrors.details = detailsErr;

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}

export function validateModerationNotePayload(
  body: unknown,
  label = 'Moderation Note'
): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ note: `Invalid ${label.toLowerCase()} payload.` });
  }
  const data = body as Record<string, unknown>;
  const noteErr = validateRequired(data.note, label, 5, 600);
  return noteErr ? failValidation({ note: noteErr }) : okValidation();
}

export function validateFieldResultPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid field visit payload.' });
  }
  const data = body as Record<string, unknown>;
  const result = data.result;
  if (result !== 'Passed' && result !== 'Needs Follow-up' && result !== 'Failed') {
    return failValidation({ result: 'Invalid verification result status.' });
  }
  if (result === 'Passed') {
    if (data.checkedIn !== true) {
      return failValidation({
        checkedIn: 'GPS Check-In at the property gate is required before marking Passed (L4).',
      });
    }
    const completed = Number(data.checklistCompletedCount ?? 0);
    const total = Number(data.checklistTotal ?? 0);
    if (!Number.isFinite(completed) || !Number.isFinite(total) || total <= 0 || completed < total) {
      return failValidation({
        checklist: 'All on-site verification checklist items must be completed before marking Passed (L4).',
      });
    }
  } else {
    const notesErr = validateRequired(data.notes, 'Field Agent Visit Notes', 5, 1000);
    if (notesErr) {
      return failValidation({ notes: notesErr });
    }
  }
  return okValidation();
}

export function validateSeoSettingsPayload(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return failValidation({ form: 'Invalid settings payload.' });
  }
  const data = body as Record<string, unknown>;
  const fieldErrors: Record<string, string> = {};

  if (data.type === 'seo') {
    const titleErr = validateRequired(data.seoTitle, 'Homepage SEO Title', 10, 160);
    if (titleErr) fieldErrors.seoTitle = titleErr;
    const descErr = validateRequired(data.seoDesc, 'Anand Meta Description', 20, 320);
    if (descErr) fieldErrors.seoDesc = descErr;
  } else if (data.type === 'template') {
    const tplErr = validateRequired(data.notifyTemplate, 'Notification template', 15, 500);
    if (tplErr) fieldErrors.notifyTemplate = tplErr;
  } else {
    fieldErrors.type = 'Invalid settings update type.';
  }

  return Object.keys(fieldErrors).length > 0 ? failValidation(fieldErrors) : okValidation();
}
