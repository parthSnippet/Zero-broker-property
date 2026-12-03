export type UserRole = 'seeker' | 'owner' | 'admin' | 'agent';

export type VerificationLevel = 'L0' | 'L1' | 'L2' | 'L3' | 'L4';

export type ApprovalStatus =
  | 'Pending'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Needs Changes'
  | 'Draft';

export type ListingIntent = 'rent' | 'buy' | 'room' | 'pg';

export type PropertyType =
  | 'Apartment'
  | 'Independent House'
  | 'Single Room'
  | 'PG / Hostel'
  | 'Commercial Shop';

export type FurnishingType = 'Furnished' | 'Semi-Furnished' | 'Unfurnished';

export type AnandLocality =
  | 'Vallabh Vidyanagar'
  | 'Bakrol'
  | 'Karamsad'
  | 'V V Nagar'
  | 'Sardar Ganj'
  | 'Ganesh Chowkdi'
  | 'Jitodia';

export interface PGSharingOption {
  label: string;
  bedsAvailable: number;
  totalBeds: number;
  monthlyRent: number;
  mealsIncluded: boolean;
}

export interface Property {
  id: string;
  title: string;
  intent: ListingIntent;
  propertyType: PropertyType;
  locality: AnandLocality;
  address: string;
  landmark: string;
  price: number; // monthly rent in INR, or total sale price in INR
  deposit: number;
  priceUnit: 'month' | 'total';
  bedrooms: number;
  bathrooms: number;
  areaSqFt: number;
  furnishing: FurnishingType;
  floorInfo: string;
  preferredTenants: string;
  availableFrom: string;
  amenities: string[];
  houseRules: string[];
  description: string;
  images: string[];
  ownerId: string;
  ownerName: string;
  ownerPhoneMasked: string;
  verificationLevel: VerificationLevel;
  approvalStatus: ApprovalStatus;
  moderationNote?: string;
  zeroBrokerage: true;
  studentFriendly: boolean;
  isBoosted?: boolean;
  viewsCount: number;
  createdAt: string;
  pgOptions?: PGSharingOption[];
  genderPreference?: 'Boys' | 'Girls' | 'Co-ed';
}

export interface RoommateProfile {
  id: string;
  userId: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  occupation: string;
  institutionOrCompany: string;
  preferredLocalities: AnandLocality[];
  budgetMax: number;
  moveInMonth: string;
  habits: string[];
  bio: string;
  verificationLevel: VerificationLevel;
  matchScore: number;
  hasRoomAlready: boolean;
  connected?: boolean;
}

export interface ChatMessage {
  id: string;
  senderRole: 'seeker' | 'owner';
  senderName: string;
  text: string;
  timestamp: string;
}

export interface Enquiry {
  id: string;
  propertyId: string;
  propertyTitle: string;
  locality: AnandLocality;
  seekerId: string;
  seekerName: string;
  seekerPhoneMasked: string;
  ownerId: string;
  ownerName: string;
  message: string;
  moveInDate: string;
  occupation: string;
  status: 'New' | 'Replied' | 'Visit Scheduled' | 'Closed';
  createdAt: string;
  messages: ChatMessage[];
}

export interface VisitBooking {
  id: string;
  propertyId: string;
  propertyTitle: string;
  locality: AnandLocality;
  seekerId: string;
  seekerName: string;
  ownerId: string;
  ownerName: string;
  date: string;
  slot: string;
  status: 'Requested' | 'Confirmed' | 'Completed' | 'Cancelled';
}

export interface SupportTicket {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  category: string;
  subject: string;
  description: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  createdAt: string;
  adminReply?: string;
}

export interface NotificationItem {
  id: string;
  targetRole: UserRole | 'all';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface SavedSearch {
  id: string;
  label: string;
  intent: ListingIntent | 'all';
  locality: AnandLocality | 'All';
  maxBudget?: number;
  createdAt: string;
}

export interface ReviewItem {
  id: string;
  propertyId: string;
  propertyTitle: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface UserAccount {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  locality: AnandLocality;
  verificationLevel: VerificationLevel;
  status: 'Active' | 'Flagged' | 'Blocked';
  joinedAt: string;
  listingsCount: number;
  enquiriesCount: number;
  riskNote?: string;
}

export interface DocumentReviewItem {
  id: string;
  userId: string;
  userName: string;
  propertyId?: string;
  docType: 'Aadhaar Masked ID' | 'Electricity Bill' | 'Property Tax Receipt' | 'Index II Ownership';
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface VideoReviewItem {
  id: string;
  propertyId: string;
  propertyTitle: string;
  ownerName: string;
  durationSec: number;
  submittedAt: string;
  status: 'Pending' | 'Approved' | 'Rejected';
}

export interface ReportAppealItem {
  id: string;
  type: 'Property Report' | 'Blocked Number Appeal';
  targetId: string; // propertyId or phone
  targetTitle: string;
  submittedBy: string;
  reason: string;
  details: string;
  status: 'Open' | 'Under Review' | 'Resolved' | 'Dismissed';
  createdAt: string;
}

export interface FieldVisitTask {
  id: string;
  propertyId: string;
  propertyTitle: string;
  locality: AnandLocality;
  address: string;
  ownerName: string;
  ownerPhoneMasked: string;
  scheduledDate: string;
  scheduledSlot: string;
  agentId: string;
  checkedIn: boolean;
  gpsCoords?: string;
  checkInTime?: string;
  checklist: {
    id: string;
    label: string;
    checked: boolean;
  }[];
  photos: string[];
  notes: string;
  result: 'Pending' | 'Passed' | 'Failed' | 'Needs Follow-up';
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
}

export interface GeoLocalityConfig {
  name: AnandLocality;
  active: boolean;
  pinCode: string;
  studentHub: boolean;
  avgRent2BHK: number;
}

export interface InvoiceItem {
  id: string;
  ownerId: string;
  description: string;
  amount: number;
  status: 'Paid' | 'Pending';
  date: string;
}

export interface AuthFlowState {
  isAuthenticated: boolean;
  phone: string;
  name: string;
  ageConfirmed: boolean;
  consentAccepted: boolean;
  selectedIntent: string;
}
