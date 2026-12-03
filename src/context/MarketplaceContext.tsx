import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_DOC_REVIEWS,
  INITIAL_ENQUIRIES,
  INITIAL_FIELD_VISITS,
  INITIAL_GEO_LOCALITIES,
  INITIAL_INVOICES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROPERTIES,
  INITIAL_REPORTS_APPEALS,
  INITIAL_REVIEWS,
  INITIAL_ROOMMATES,
  INITIAL_SAVED_SEARCHES,
  INITIAL_TICKETS,
  INITIAL_USERS,
  INITIAL_VIDEO_REVIEWS,
  INITIAL_VISITS,
} from '../data/mockData';
import {
  AnandLocality,
  ApprovalStatus,
  AuditLogEntry,
  AuthFlowState,
  DocumentReviewItem,
  Enquiry,
  FieldVisitTask,
  GeoLocalityConfig,
  InvoiceItem,
  NotificationItem,
  Property,
  ReportAppealItem,
  ReviewItem,
  RoommateProfile,
  SavedSearch,
  SupportTicket,
  UserAccount,
  UserRole,
  VerificationLevel,
  VideoReviewItem,
  VisitBooking,
} from '../types/marketplace';
import { apiRequest, getAccessToken } from '../services/apiClient';
import { getStorageItem, removeStorageItem, setStorageItem } from '../utils/storage';
import {
  isSafeImageUrl,
  sanitizeText,
  validateChatMessagePayload,
  validateEnquiryPayload,
  validateFieldResultPayload,
  validateModerationNotePayload,
  validatePropertyPayload,
  validateReportPayload,
  validateRequired,
  validateReviewPayload,
  validateRoommateProfilePayload,
  validateTicketPayload,
  validateVisitPayload,
} from '../utils/validators';
import { useAuth } from './AuthContext';

const STORAGE_KEY = 'zero_broker_property_v1';

export interface ToastAction {
  label: string;
  to?: string;
  onClick?: () => void;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
  action?: ToastAction;
  dedupeKey?: string;
  closing?: boolean;
}

interface PersistedState {
  currentRole: UserRole;
  selectedLocality: AnandLocality | 'All Anand';
  authFlow: AuthFlowState;
  properties: Property[];
  savedPropertyIds: string[];
  savedSearches: SavedSearch[];
  roommates: RoommateProfile[];
  myRoommateProfile: RoommateProfile;
  enquiries: Enquiry[];
  visits: VisitBooking[];
  reviews: ReviewItem[];
  tickets: SupportTicket[];
  notifications: NotificationItem[];
  users: UserAccount[];
  docReviews: DocumentReviewItem[];
  videoReviews: VideoReviewItem[];
  reportsAppeals: ReportAppealItem[];
  fieldVisits: FieldVisitTask[];
  geoLocalities: GeoLocalityConfig[];
  auditLogs: AuditLogEntry[];
  invoices: InvoiceItem[];
}

const DEFAULT_MY_ROOMMATE_PROFILE: RoommateProfile = {
  id: 'RM-SELF',
  userId: 'USR-301',
  name: 'Aarav Joshi',
  age: 21,
  gender: 'Male',
  occupation: 'B.Tech Mechanical (3rd Year)',
  institutionOrCompany: 'BVM Engineering College',
  preferredLocalities: ['Vallabh Vidyanagar', 'V V Nagar'],
  budgetMax: 6000,
  moveInMonth: 'December 2026',
  habits: ['Vegetarian', 'Non-Smoker', 'Early Riser', 'Quiet Study Hours'],
  bio: 'Looking for a clean, quiet flatmate near Mota Bazaar or BVM campus.',
  verificationLevel: 'L1',
  matchScore: 95,
  hasRoomAlready: false,
};

function sanitizePersistedState(raw: PersistedState, fallback: PersistedState): PersistedState {
  if (!raw || typeof raw !== 'object') return fallback;

  const safeProperties = Array.isArray(raw.properties)
    ? raw.properties
        .filter((p): p is Property => Boolean(p && typeof p === 'object' && typeof p.id === 'string'))
        .map((p) => ({
          ...p,
          title: sanitizeText(p.title, 160) || 'Untitled Listing',
          description: sanitizeText(p.description, 2500),
          address: sanitizeText(p.address, 260),
          landmark: sanitizeText(p.landmark, 180),
          price: Number.isFinite(Number(p.price)) && Number(p.price) >= 0 ? Number(p.price) : 0,
          deposit: Number.isFinite(Number(p.deposit)) && Number(p.deposit) >= 0 ? Number(p.deposit) : 0,
          areaSqFt:
            Number.isFinite(Number(p.areaSqFt)) && Number(p.areaSqFt) >= 0 ? Number(p.areaSqFt) : 0,
          images: Array.isArray(p.images) ? p.images.filter(isSafeImageUrl) : [],
          zeroBrokerage: true as const,
        }))
    : fallback.properties;

  return {
    ...fallback,
    ...raw,
    properties: safeProperties.length > 0 ? safeProperties : fallback.properties,
    savedPropertyIds: Array.isArray(raw.savedPropertyIds)
      ? raw.savedPropertyIds.filter((id): id is string => typeof id === 'string')
      : fallback.savedPropertyIds,
    savedSearches: Array.isArray(raw.savedSearches) ? raw.savedSearches : fallback.savedSearches,
    roommates: Array.isArray(raw.roommates) ? raw.roommates : fallback.roommates,
    myRoommateProfile:
      raw.myRoommateProfile && typeof raw.myRoommateProfile === 'object'
        ? raw.myRoommateProfile
        : fallback.myRoommateProfile,
    enquiries: Array.isArray(raw.enquiries) ? raw.enquiries : fallback.enquiries,
    visits: Array.isArray(raw.visits) ? raw.visits : fallback.visits,
    reviews: Array.isArray(raw.reviews) ? raw.reviews : fallback.reviews,
    tickets: Array.isArray(raw.tickets) ? raw.tickets : fallback.tickets,
    notifications: Array.isArray(raw.notifications) ? raw.notifications : fallback.notifications,
    users: Array.isArray(raw.users) ? raw.users : fallback.users,
    docReviews: Array.isArray(raw.docReviews) ? raw.docReviews : fallback.docReviews,
    videoReviews: Array.isArray(raw.videoReviews) ? raw.videoReviews : fallback.videoReviews,
    reportsAppeals: Array.isArray(raw.reportsAppeals) ? raw.reportsAppeals : fallback.reportsAppeals,
    fieldVisits: Array.isArray(raw.fieldVisits) ? raw.fieldVisits : fallback.fieldVisits,
    geoLocalities: Array.isArray(raw.geoLocalities) ? raw.geoLocalities : fallback.geoLocalities,
    auditLogs: Array.isArray(raw.auditLogs) ? raw.auditLogs : fallback.auditLogs,
    invoices: Array.isArray(raw.invoices) ? raw.invoices : fallback.invoices,
  };
}

function getInitialPersistedState(): PersistedState {
  const defaultState: PersistedState = {
    currentRole: 'seeker',
    selectedLocality: 'All Anand',
    authFlow: {
      isAuthenticated: false,
      phone: '',
      name: '',
      ageConfirmed: false,
      consentAccepted: false,
      selectedIntent: 'Find a Room / Flat',
    },
    properties: INITIAL_PROPERTIES,
    savedPropertyIds: ['PROP-1001', 'PROP-1004'],
    savedSearches: INITIAL_SAVED_SEARCHES,
    roommates: INITIAL_ROOMMATES,
    myRoommateProfile: DEFAULT_MY_ROOMMATE_PROFILE,
    enquiries: INITIAL_ENQUIRIES,
    visits: INITIAL_VISITS,
    reviews: INITIAL_REVIEWS,
    tickets: INITIAL_TICKETS,
    notifications: INITIAL_NOTIFICATIONS,
    users: INITIAL_USERS,
    docReviews: INITIAL_DOC_REVIEWS,
    videoReviews: INITIAL_VIDEO_REVIEWS,
    reportsAppeals: INITIAL_REPORTS_APPEALS,
    fieldVisits: INITIAL_FIELD_VISITS,
    geoLocalities: INITIAL_GEO_LOCALITIES,
    auditLogs: INITIAL_AUDIT_LOGS,
    invoices: INITIAL_INVOICES,
  };
  const loaded = getStorageItem<PersistedState>(STORAGE_KEY, defaultState);
  return sanitizePersistedState(loaded, defaultState);
}

interface MarketplaceContextValue extends PersistedState {
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (
    title: string,
    description?: string,
    tone?: ToastMessage['tone'],
    options?: { action?: ToastAction; dedupeKey?: string; durationMs?: number }
  ) => void;
  promptLoginToast: (description?: string, nextPath?: string) => void;
  setCurrentRole: (role: UserRole) => void;
  setSelectedLocality: (loc: AnandLocality | 'All Anand') => void;
  updateAuthFlow: (partial: Partial<AuthFlowState>) => void;
  toggleSaveProperty: (propertyId: string) => void;
  addSavedSearch: (search: Omit<SavedSearch, 'id' | 'createdAt'>) => void;
  deleteSavedSearch: (id: string) => void;
  createProperty: (
    prop: Omit<Property, 'id' | 'createdAt' | 'viewsCount' | 'zeroBrokerage'> & { id?: string }
  ) => Property | null;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  submitEnquiry: (payload: {
    propertyId: string;
    message: string;
    moveInDate: string;
    occupation: string;
  }) => Enquiry | null;
  sendChatMessage: (enquiryId: string, senderRole: 'seeker' | 'owner', text: string) => void;
  bookVisit: (payload: { propertyId: string; date: string; slot: string }) => void;
  updateVisitStatus: (visitId: string, status: VisitBooking['status']) => void;
  toggleRoommateConnect: (roommateId: string) => void;
  updateMyRoommateProfile: (profile: RoommateProfile) => void;
  addReview: (payload: { propertyId: string; rating: number; comment: string }) => void;
  createSupportTicket: (payload: { category: string; subject: string; description: string }) => void;
  resolveSupportTicket: (ticketId: string, status: SupportTicket['status'], adminReply?: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: UserRole) => void;
  // Admin actions
  moderateProperty: (
    propertyId: string,
    status: ApprovalStatus,
    note?: string,
    verificationLevel?: VerificationLevel
  ) => void;
  updateUserStatus: (userId: string, status: UserAccount['status'], riskNote?: string) => void;
  reviewDocument: (docId: string, status: 'Approved' | 'Rejected') => void;
  reviewVideo: (videoId: string, status: 'Approved' | 'Rejected') => void;
  submitReportOrAppeal: (payload: Omit<ReportAppealItem, 'id' | 'status' | 'createdAt'>) => void;
  updateReportAppealStatus: (id: string, status: ReportAppealItem['status']) => void;
  toggleGeoLocality: (name: AnandLocality) => void;
  dispatchFieldVisit: (propertyId: string) => void;
  // Field Agent actions
  checkInFieldVisit: (visitId: string, coords: string) => void;
  toggleFieldChecklist: (visitId: string, checklistId: string) => void;
  addFieldPhoto: (visitId: string, photoUrl: string) => void;
  updateFieldNotes: (visitId: string, notes: string) => void;
  submitFieldResult: (visitId: string, result: FieldVisitTask['result']) => void;
  // Owner extras
  toggleBoostProperty: (propertyId: string) => void;
  updatePGBedCount: (propertyId: string, optionLabel: string, delta: number) => void;
  resetDemoData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | null>(null);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [state, setState] = useState<PersistedState>(() => getInitialPersistedState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    setStorageItem(STORAGE_KEY, state);
  }, [state]);

  useEffect(() => {
    let active = true;
    void apiRequest<{ success: boolean; authenticated: boolean; properties?: Property[] }>(
      '/api/properties'
    ).then((res) => {
      if (!active || !res.ok || !res.data?.properties || res.data.properties.length === 0) {
        return;
      }
      // Only overwrite local cache with server properties when authenticated (full dataset),
      // so static/local edits remain intact and logged-out users receive redacted fields cleanly in views.
      if (res.data.authenticated) {
        setState((prev) => ({
          ...prev,
          properties: res.data!.properties!,
        }));
      }
    });
    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (user) {
      setState((prev) => ({
        ...prev,
        currentRole: user.role,
        authFlow: {
          ...prev.authFlow,
          isAuthenticated: true,
          name: user.name,
          phone: user.phone,
        },
      }));
    } else {
      setState((prev) => ({
        ...prev,
        authFlow: {
          ...prev.authFlow,
          isAuthenticated: false,
        },
      }));
    }
  }, [user]);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 200);
  };

  const pushToast: MarketplaceContextValue['pushToast'] = (
    title,
    description,
    tone = 'success',
    options
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const dedupeKey = options?.dedupeKey || `${tone}:${title}:${description || ''}`;
    const durationMs = options?.durationMs ?? 3800;

    setToasts((prev) => {
      const filtered = prev.filter((t) => !t.closing && t.dedupeKey !== dedupeKey);
      return [
        ...filtered.slice(-2),
        {
          id,
          title,
          description,
          tone,
          action: options?.action,
          dedupeKey,
        },
      ];
    });

    setTimeout(() => {
      dismissToast(id);
    }, durationMs);
  };

  const promptLoginToast = (
    description = 'Please login to continue and access this feature.',
    nextPath?: string
  ) => {
    const targetNext =
      nextPath ||
      (typeof window !== 'undefined'
        ? `${window.location.pathname}${window.location.search}`
        : '/');
    const loginUrl =
      targetNext && targetNext !== '/' && !targetNext.startsWith('/login')
        ? `/login?next=${encodeURIComponent(targetNext)}`
        : '/login';

    pushToast('Login Required', description, 'info', {
      dedupeKey: 'auth-required',
      durationMs: 4200,
      action: {
        label: 'Login',
        to: loginUrl,
      },
    });
  };

  const appendAudit = (
    logs: AuditLogEntry[],
    actor: string,
    action: string,
    target: string
  ): AuditLogEntry[] => [
    {
      id: `LOG-${Math.floor(100 + Math.random() * 899)}`,
      actor,
      action,
      target,
      timestamp: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
    ...logs,
  ];

  const syncWithServer = (
    path: string,
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    body?: unknown,
    onRejected?: (errorMsg: string) => void
  ) => {
    void apiRequest(path, { method, body }).then((res) => {
      if (!res.ok && !res.networkError && res.status >= 400) {
        onRejected?.(res.error || 'Server rejected this action.');
      }
    });
  };

  const setCurrentRole = (role: UserRole) => {
    setState((prev) => ({ ...prev, currentRole: role }));
    const labelMap: Record<UserRole, string> = {
      seeker: 'Property Seeker (Aarav Joshi)',
      owner: 'Property Owner (Rameshbhai Patel)',
      admin: 'Administrator (Priya Nair)',
      agent: 'Field Agent (Chirag Parmar)',
    };
    pushToast(`Switched demo role to ${labelMap[role]}`, undefined, 'info');
  };

  const setSelectedLocality = (loc: AnandLocality | 'All Anand') => {
    setState((prev) => ({ ...prev, selectedLocality: loc }));
  };

  const updateAuthFlow = (partial: Partial<AuthFlowState>) => {
    setState((prev) => ({
      ...prev,
      authFlow: { ...prev.authFlow, ...partial },
    }));
  };

  const toggleSaveProperty = (propertyId: string) => {
    if (!user) {
      promptLoginToast('Please login to save listings to your shortlist.');
      return;
    }
    setState((prev) => {
      const exists = prev.savedPropertyIds.includes(propertyId);
      const next = exists
        ? prev.savedPropertyIds.filter((id) => id !== propertyId)
        : [propertyId, ...prev.savedPropertyIds];
      return { ...prev, savedPropertyIds: next };
    });
    const wasSaved = state.savedPropertyIds.includes(propertyId);
    pushToast(wasSaved ? 'Removed from Saved Listings' : 'Saved to your shortlist', undefined, 'info');
  };

  const addSavedSearch = (search: Omit<SavedSearch, 'id' | 'createdAt'>) => {
    if (!user) {
      promptLoginToast('Please login to save custom property searches.');
      return;
    }
    const labelErr = validateRequired(search.label, 'Search label', 2, 120);
    if (labelErr) {
      pushToast('Validation Error', labelErr, 'error');
      return;
    }
    const newSearch: SavedSearch = {
      ...search,
      label: sanitizeText(search.label, 120),
      id: `SS-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      savedSearches: [newSearch, ...prev.savedSearches],
    }));
    pushToast('Search filter saved', newSearch.label);
  };

  const deleteSavedSearch = (id: string) => {
    setState((prev) => ({
      ...prev,
      savedSearches: prev.savedSearches.filter((s) => s.id !== id),
    }));
    pushToast('Saved search removed', undefined, 'info');
  };

  const createProperty: MarketplaceContextValue['createProperty'] = (prop) => {
    const isDraft = prop.approvalStatus === 'Draft';
    const validation = validatePropertyPayload(prop, { isDraft });
    if (!validation.valid) {
      pushToast('Listing Validation Failed', validation.error, 'error');
      return null;
    }

    const nextNum = 1010 + state.properties.length;
    const newProp: Property = {
      ...prop,
      id: prop.id || `PROP-${nextNum}`,
      title: sanitizeText(prop.title, 160),
      description: sanitizeText(prop.description, 2500),
      address: sanitizeText(prop.address, 260),
      landmark: sanitizeText(prop.landmark, 180),
      floorInfo: sanitizeText(prop.floorInfo, 100),
      preferredTenants: sanitizeText(prop.preferredTenants, 120),
      availableFrom: sanitizeText(prop.availableFrom, 80),
      images: Array.isArray(prop.images) ? prop.images.filter(isSafeImageUrl) : [],
      zeroBrokerage: true,
      viewsCount: 1,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      properties: [newProp, ...prev.properties],
      notifications: [
        {
          id: `NOT-${Date.now()}`,
          targetRole: 'admin',
          title: `New Listing Submitted: ${newProp.id}`,
          message: `${newProp.title} (${newProp.locality}) is ${newProp.approvalStatus} for moderation.`,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
      auditLogs: appendAudit(
        prev.auditLogs,
        `Owner (${newProp.ownerName})`,
        newProp.approvalStatus === 'Draft' ? 'Saved Listing Draft' : 'Submitted New Listing',
        `${newProp.id} · ${newProp.title}`
      ),
    }));

    if (getAccessToken()) {
      syncWithServer('/api/properties', 'POST', newProp, (errMsg) => {
        setState((prev) => ({
          ...prev,
          properties: prev.properties.filter((p) => p.id !== newProp.id),
        }));
        pushToast('Server Validation Rejected', errMsg, 'error');
      });
    }

    pushToast(
      newProp.approvalStatus === 'Draft' ? 'Listing saved as draft' : 'Listing submitted for verification',
      `${newProp.id} is now visible in My Listings (${newProp.approvalStatus}).`
    );
    return newProp;
  };

  const updateProperty = (id: string, updates: Partial<Property>) => {
    const existing = state.properties.find((p) => p.id === id);
    if (!existing) return;

    const merged: Property = {
      ...existing,
      ...updates,
      title: updates.title !== undefined ? sanitizeText(updates.title, 160) : existing.title,
      description:
        updates.description !== undefined
          ? sanitizeText(updates.description, 2500)
          : existing.description,
      address: updates.address !== undefined ? sanitizeText(updates.address, 260) : existing.address,
      landmark:
        updates.landmark !== undefined ? sanitizeText(updates.landmark, 180) : existing.landmark,
      images:
        updates.images !== undefined ? updates.images.filter(isSafeImageUrl) : existing.images,
    };

    const validation = validatePropertyPayload(merged, {
      isDraft: merged.approvalStatus === 'Draft',
    });
    if (!validation.valid) {
      pushToast('Property Update Rejected', validation.error, 'error');
      return;
    }

    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) => (p.id === id ? merged : p)),
    }));

    if (getAccessToken()) {
      syncWithServer(`/api/properties/${encodeURIComponent(id)}`, 'PUT', merged, (errMsg) => {
        setState((prev) => ({
          ...prev,
          properties: prev.properties.map((p) => (p.id === id ? existing : p)),
        }));
        pushToast('Server Validation Rejected', errMsg, 'error');
      });
    }

    pushToast('Property updated', `${id} changes saved.`);
  };

  const deleteProperty = (id: string) => {
    setState((prev) => ({
      ...prev,
      properties: prev.properties.filter((p) => p.id !== id),
    }));
    if (getAccessToken()) {
      syncWithServer(`/api/properties/${encodeURIComponent(id)}`, 'DELETE');
    }
    pushToast('Listing deleted', `${id} has been removed.`, 'info');
  };

  const submitEnquiry: MarketplaceContextValue['submitEnquiry'] = ({
    propertyId,
    message,
    moveInDate,
    occupation,
  }) => {
    if (!user) {
      promptLoginToast('Please login to send direct enquiries to property owners.');
      return null;
    }
    const validation = validateEnquiryPayload({ propertyId, message, moveInDate, occupation });
    if (!validation.valid) {
      pushToast('Enquiry Validation Failed', validation.error, 'error');
      return null;
    }

    const prop = state.properties.find((p) => p.id === propertyId);
    if (!prop) {
      pushToast('Property Not Found', 'The selected listing is unavailable.', 'error');
      return null;
    }

    const cleanMessage = sanitizeText(message, 1000);
    const cleanOccupation = sanitizeText(occupation, 120);
    const seekerName = user?.name || state.authFlow.name || 'Aarav Joshi';
    const seekerId = user?.id || 'USR-301';

    const newEnq: Enquiry = {
      id: `ENQ-${Math.floor(5010 + Math.random() * 4000)}`,
      propertyId: prop.id,
      propertyTitle: prop.title,
      locality: prop.locality,
      seekerId,
      seekerName,
      seekerPhoneMasked: '+91 97240 ••112',
      ownerId: prop.ownerId,
      ownerName: prop.ownerName,
      message: cleanMessage,
      moveInDate,
      occupation: cleanOccupation,
      status: 'New',
      createdAt: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      messages: [
        {
          id: `MSG-${Date.now()}`,
          senderRole: 'seeker',
          senderName: seekerName,
          text: cleanMessage,
          timestamp: 'Just now',
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      enquiries: [newEnq, ...prev.enquiries],
      notifications: [
        {
          id: `NOT-${Date.now()}`,
          targetRole: 'owner',
          title: `New Enquiry on ${prop.id}`,
          message: `${seekerName} enquired about ${prop.title}.`,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));

    syncWithServer(
      '/api/enquiries',
      'POST',
      { propertyId, message: cleanMessage, moveInDate, occupation: cleanOccupation },
      (errMsg) => {
        setState((prev) => ({
          ...prev,
          enquiries: prev.enquiries.filter((e) => e.id !== newEnq.id),
        }));
        pushToast('Server Validation Rejected', errMsg, 'error');
      }
    );

    pushToast('Owner-direct enquiry sent', `${newEnq.id} added to My Requests and Owner Lead Inbox.`);
    return newEnq;
  };

  const sendChatMessage = (enquiryId: string, senderRole: 'seeker' | 'owner', text: string) => {
    const validation = validateChatMessagePayload({ text });
    if (!validation.valid) {
      pushToast('Message Error', validation.error, 'error');
      return;
    }

    const cleanText = sanitizeText(text, 1000);
    setState((prev) => ({
      ...prev,
      enquiries: prev.enquiries.map((e) => {
        if (e.id !== enquiryId) return e;
        const senderName = senderRole === 'seeker' ? e.seekerName : e.ownerName;
        return {
          ...e,
          status: senderRole === 'owner' && e.status === 'New' ? 'Replied' : e.status,
          messages: [
            ...e.messages,
            {
              id: `MSG-${Date.now()}`,
              senderRole,
              senderName,
              text: cleanText,
              timestamp: 'Just now',
            },
          ],
        };
      }),
    }));

    if (getAccessToken()) {
      syncWithServer(
        `/api/enquiries/${encodeURIComponent(enquiryId)}/messages`,
        'POST',
        { text: cleanText },
        (errMsg) => pushToast('Server Validation Rejected', errMsg, 'error')
      );
    }
  };

  const bookVisit = ({ propertyId, date, slot }: { propertyId: string; date: string; slot: string }) => {
    if (!user) {
      promptLoginToast('Please login to request a property visit.');
      return;
    }
    const validation = validateVisitPayload({ propertyId, date, slot });
    if (!validation.valid) {
      pushToast('Visit Booking Failed', validation.error, 'error');
      return;
    }

    const prop = state.properties.find((p) => p.id === propertyId);
    if (!prop) return;

    const visit: VisitBooking = {
      id: `VIS-${Math.floor(710 + Math.random() * 280)}`,
      propertyId: prop.id,
      propertyTitle: prop.title,
      locality: prop.locality,
      seekerId: user?.id || 'USR-301',
      seekerName: user?.name || state.authFlow.name || 'Aarav Joshi',
      ownerId: prop.ownerId,
      ownerName: prop.ownerName,
      date,
      slot: sanitizeText(slot, 60),
      status: 'Requested',
    };

    setState((prev) => ({
      ...prev,
      visits: [visit, ...prev.visits],
      notifications: [
        {
          id: `NOT-${Date.now()}`,
          targetRole: 'owner',
          title: `Visit Request for ${prop.id}`,
          message: `${visit.seekerName} requested a visit on ${date} (${visit.slot}).`,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));

    syncWithServer('/api/visits', 'POST', { propertyId, date, slot: visit.slot }, (errMsg) => {
      setState((prev) => ({
        ...prev,
        visits: prev.visits.filter((v) => v.id !== visit.id),
      }));
      pushToast('Server Validation Rejected', errMsg, 'error');
    });

    pushToast('Visit slot requested', `${date} · ${visit.slot} for ${prop.title}`);
  };

  const updateVisitStatus = (visitId: string, status: VisitBooking['status']) => {
    setState((prev) => ({
      ...prev,
      visits: prev.visits.map((v) => (v.id === visitId ? { ...v, status } : v)),
    }));
    pushToast(`Visit ${status.toLowerCase()}`, `Visit ${visitId} updated.`);
  };

  const toggleRoommateConnect = (roommateId: string) => {
    if (!user) {
      promptLoginToast('Please login to connect privately with roommate seekers.');
      return;
    }
    setState((prev) => ({
      ...prev,
      roommates: prev.roommates.map((r) =>
        r.id === roommateId ? { ...r, connected: !r.connected } : r
      ),
    }));
    const target = state.roommates.find((r) => r.id === roommateId);
    pushToast(
      target?.connected ? 'Connection request withdrawn' : `Connect request sent to ${target?.name}`,
      'Privacy-first chat unlocks once accepted.'
    );
  };

  const updateMyRoommateProfile = (profile: RoommateProfile) => {
    const validation = validateRoommateProfilePayload(profile);
    if (!validation.valid) {
      pushToast('Roommate Profile Invalid', validation.error, 'error');
      return;
    }

    const sanitizedProfile: RoommateProfile = {
      ...profile,
      name: sanitizeText(profile.name, 100),
      institutionOrCompany: sanitizeText(profile.institutionOrCompany, 140),
      bio: sanitizeText(profile.bio, 800),
      budgetMax: Number(profile.budgetMax),
    };

    setState((prev) => ({ ...prev, myRoommateProfile: sanitizedProfile }));

    if (getAccessToken()) {
      syncWithServer('/api/roommates/profile', 'PUT', sanitizedProfile, (errMsg) => {
        pushToast('Server Validation Rejected', errMsg, 'error');
      });
    }

    pushToast('Roommate profile saved', 'Your preferences are updated for Anand matches.');
  };

  const addReview = ({ propertyId, rating, comment }: { propertyId: string; rating: number; comment: string }) => {
    const validation = validateReviewPayload({ propertyId, rating, comment });
    if (!validation.valid) {
      pushToast('Review Validation Failed', validation.error, 'error');
      return;
    }

    const prop = state.properties.find((p) => p.id === propertyId);
    if (!prop) return;

    const cleanComment = sanitizeText(comment, 1000);
    const rev: ReviewItem = {
      id: `REV-${Date.now().toString().slice(-4)}`,
      propertyId,
      propertyTitle: prop.title,
      authorName: user?.name || state.authFlow.name || 'Aarav Joshi',
      rating: Number(rating),
      comment: cleanComment,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({ ...prev, reviews: [rev, ...prev.reviews] }));

    if (getAccessToken()) {
      syncWithServer(
        '/api/reviews',
        'POST',
        { propertyId, rating: Number(rating), comment: cleanComment },
        (errMsg) => {
          setState((prev) => ({
            ...prev,
            reviews: prev.reviews.filter((r) => r.id !== rev.id),
          }));
          pushToast('Server Validation Rejected', errMsg, 'error');
        }
      );
    }

    pushToast('Review published', `Thank you for reviewing ${prop.title}.`);
  };

  const createSupportTicket = (payload: {
    category: string;
    subject: string;
    description: string;
  }) => {
    const validation = validateTicketPayload(payload);
    if (!validation.valid) {
      pushToast('Support Ticket Invalid', validation.error, 'error');
      return;
    }

    const cleanCategory = sanitizeText(payload.category, 80);
    const cleanSubject = sanitizeText(payload.subject, 160);
    const cleanDescription = sanitizeText(payload.description, 1500);

    const ticket: SupportTicket = {
      id: `TKT-${Math.floor(910 + Math.random() * 80)}`,
      userId: user?.id || (state.currentRole === 'owner' ? 'OWN-201' : 'USR-301'),
      userName:
        user?.name ||
        (state.currentRole === 'owner' ? 'Rameshbhai Patel' : state.authFlow.name || 'Aarav Joshi'),
      userRole: state.currentRole,
      category: cleanCategory,
      subject: cleanSubject,
      description: cleanDescription,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      tickets: [ticket, ...prev.tickets],
      notifications: [
        {
          id: `NOT-${Date.now()}`,
          targetRole: 'admin',
          title: `New Helpdesk Ticket: ${ticket.id}`,
          message: ticket.subject,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));

    syncWithServer(
      '/api/tickets',
      'POST',
      { category: cleanCategory, subject: cleanSubject, description: cleanDescription },
      (errMsg) => {
        setState((prev) => ({
          ...prev,
          tickets: prev.tickets.filter((t) => t.id !== ticket.id),
        }));
        pushToast('Server Validation Rejected', errMsg, 'error');
      }
    );

    pushToast('Support ticket submitted', `${ticket.id} is queued in Admin Helpdesk.`);
  };

  const resolveSupportTicket = (
    ticketId: string,
    status: SupportTicket['status'],
    adminReply?: string
  ) => {
    if (adminReply !== undefined) {
      const v = validateModerationNotePayload({ note: adminReply }, 'Resolution note');
      if (!v.valid) {
        pushToast('Validation Error', v.error, 'error');
        return;
      }
    }
    const cleanReply = adminReply !== undefined ? sanitizeText(adminReply, 600) : undefined;

    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, status, adminReply: cleanReply ?? t.adminReply } : t
      ),
      auditLogs: appendAudit(prev.auditLogs, user?.name || 'Admin (Priya Nair)', `Ticket ${status}`, ticketId),
    }));

    if (getAccessToken()) {
      syncWithServer(
        `/api/admin/tickets/${encodeURIComponent(ticketId)}/resolve`,
        'PATCH',
        { status, adminReply: cleanReply || 'Resolved by Admin' },
        (errMsg) => pushToast('Server Validation Rejected', errMsg, 'error')
      );
    }

    pushToast(`Ticket ${ticketId} marked ${status}`);
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = (role: UserRole) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.targetRole === role || n.targetRole === 'all' ? { ...n, read: true } : n
      ),
    }));
  };

  const moderateProperty = (
    propertyId: string,
    status: ApprovalStatus,
    note?: string,
    verificationLevel?: VerificationLevel
  ) => {
    if (note !== undefined && note.trim() !== '') {
      const v = validateModerationNotePayload({ note }, 'Moderation Note');
      if (!v.valid) {
        pushToast('Validation Error', v.error, 'error');
        return;
      }
    }
    const cleanNote = note !== undefined ? sanitizeText(note, 600) : undefined;

    setState((prev) => {
      const targetProp = prev.properties.find((p) => p.id === propertyId);
      return {
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === propertyId
            ? {
                ...p,
                approvalStatus: status,
                moderationNote: cleanNote ?? p.moderationNote,
                verificationLevel: verificationLevel ?? p.verificationLevel,
              }
            : p
        ),
        notifications: [
          {
            id: `NOT-${Date.now()}`,
            targetRole: 'owner',
            title: `Listing ${propertyId}: ${status}`,
            message: cleanNote || `${targetProp?.title} status updated to ${status}.`,
            time: 'Just now',
            read: false,
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(
          prev.auditLogs,
          user?.name || 'Admin (Priya Nair)',
          `Set Listing Status → ${status}${verificationLevel ? ` (${verificationLevel})` : ''}`,
          `${propertyId} · ${targetProp?.title ?? ''}`
        ),
      };
    });

    const targetPropSnapshot = state.properties.find((p) => p.id === propertyId);

    if (getAccessToken()) {
      syncWithServer(
        `/api/admin/properties/${encodeURIComponent(propertyId)}/moderate`,
        'PATCH',
        {
          status,
          note: cleanNote || `Moderated (${status}) by Admin`,
          verificationLevel,
          property: targetPropSnapshot,
        },
        (errMsg) => pushToast('Server Validation Rejected', errMsg, 'error')
      );
    }

    pushToast(`Listing ${propertyId} → ${status}`, 'Owner dashboard & public search updated.');
  };

  const updateUserStatus = (userId: string, status: UserAccount['status'], riskNote?: string) => {
    if (riskNote !== undefined && riskNote.trim() !== '') {
      const v = validateModerationNotePayload({ note: riskNote }, 'Status Reason Note');
      if (!v.valid) {
        pushToast('Validation Error', v.error, 'error');
        return;
      }
    }
    const cleanRiskNote = riskNote !== undefined ? sanitizeText(riskNote, 600) : undefined;

    setState((prev) => {
      const targetUser = prev.users.find((u) => u.id === userId);
      return {
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, status, riskNote: cleanRiskNote ?? u.riskNote } : u
        ),
        auditLogs: appendAudit(
          prev.auditLogs,
          user?.name || 'Admin (Priya Nair)',
          `User Status → ${status}`,
          `${userId} (${targetUser?.name ?? ''})`
        ),
      };
    });

    if (getAccessToken()) {
      syncWithServer(
        `/api/admin/users/${encodeURIComponent(userId)}/status`,
        'PATCH',
        { status, riskNote: cleanRiskNote || `Updated to ${status}` },
        (errMsg) => pushToast('Server Validation Rejected', errMsg, 'error')
      );
    }

    pushToast(`User ${userId} is now ${status}`);
  };

  const reviewDocument = (docId: string, status: 'Approved' | 'Rejected') => {
    setState((prev) => ({
      ...prev,
      docReviews: prev.docReviews.map((d) => (d.id === docId ? { ...d, status } : d)),
      auditLogs: appendAudit(prev.auditLogs, user?.name || 'Admin (Priya Nair)', `Document ${status}`, docId),
    }));
    pushToast(`Document ${docId} ${status.toLowerCase()}`);
  };

  const reviewVideo = (videoId: string, status: 'Approved' | 'Rejected') => {
    setState((prev) => ({
      ...prev,
      videoReviews: prev.videoReviews.map((v) => (v.id === videoId ? { ...v, status } : v)),
      auditLogs: appendAudit(prev.auditLogs, user?.name || 'Admin (Priya Nair)', `Video Review ${status}`, videoId),
    }));
    pushToast(`Video ${videoId} ${status.toLowerCase()}`);
  };

  const submitReportOrAppeal = (
    payload: Omit<ReportAppealItem, 'id' | 'status' | 'createdAt'>
  ) => {
    if (payload.type === 'Property Report') {
      const v = validateReportPayload(payload);
      if (!v.valid) {
        pushToast('Report Validation Failed', v.error, 'error');
        return;
      }
    } else {
      const detailsErr = validateRequired(payload.details, 'Appeal explanation', 15, 1200);
      if (detailsErr) {
        pushToast('Appeal Validation Failed', detailsErr, 'error');
        return;
      }
    }

    const cleanDetails = sanitizeText(payload.details, 1200);
    const cleanReason = sanitizeText(payload.reason, 120);
    const item: ReportAppealItem = {
      ...payload,
      reason: cleanReason,
      details: cleanDetails,
      submittedBy: sanitizeText(payload.submittedBy, 100),
      targetTitle: sanitizeText(payload.targetTitle, 200),
      id: `${payload.type === 'Property Report' ? 'REP' : 'APL'}-${Math.floor(810 + Math.random() * 180)}`,
      status: 'Open',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      reportsAppeals: [item, ...prev.reportsAppeals],
      notifications: [
        {
          id: `NOT-${Date.now()}`,
          targetRole: 'admin',
          title: `New ${payload.type}: ${item.id}`,
          message: `${item.targetTitle} — ${item.reason}`,
          time: 'Just now',
          read: false,
        },
        ...prev.notifications,
      ],
    }));

    if (payload.type === 'Property Report') {
      syncWithServer(
        '/api/reports',
        'POST',
        { targetId: payload.targetId, reason: cleanReason, details: cleanDetails },
        (errMsg) => {
          setState((prev) => ({
            ...prev,
            reportsAppeals: prev.reportsAppeals.filter((r) => r.id !== item.id),
          }));
          pushToast('Server Validation Rejected', errMsg, 'error');
        }
      );
    }

    pushToast(`${payload.type} submitted`, `Reference ${item.id} sent to Trust & Safety team.`);
  };

  const updateReportAppealStatus = (id: string, status: ReportAppealItem['status']) => {
    setState((prev) => ({
      ...prev,
      reportsAppeals: prev.reportsAppeals.map((r) => (r.id === id ? { ...r, status } : r)),
      auditLogs: appendAudit(prev.auditLogs, user?.name || 'Admin (Priya Nair)', `Report/Appeal → ${status}`, id),
    }));
    pushToast(`${id} marked ${status}`);
  };

  const toggleGeoLocality = (name: AnandLocality) => {
    setState((prev) => ({
      ...prev,
      geoLocalities: prev.geoLocalities.map((g) =>
        g.name === name ? { ...g, active: !g.active } : g
      ),
    }));
    pushToast(`Updated service status for ${name}`);
  };

  const dispatchFieldVisit = (propertyId: string) => {
    const prop = state.properties.find((p) => p.id === propertyId);
    if (!prop) return;
    const already = state.fieldVisits.find((fv) => fv.propertyId === propertyId && fv.result === 'Pending');
    if (already) {
      pushToast('Field visit already scheduled', `${already.id} is active in Field Agent queue.`, 'info');
      return;
    }
    const newTask: FieldVisitTask = {
      id: `FV-${Math.floor(110 + Math.random() * 880)}`,
      propertyId: prop.id,
      propertyTitle: prop.title,
      locality: prop.locality,
      address: prop.address,
      ownerName: prop.ownerName,
      ownerPhoneMasked: prop.ownerPhoneMasked,
      scheduledDate: 'Today · 30 Nov 2026',
      scheduledSlot: '04:30 PM',
      agentId: 'AGT-401',
      checkedIn: false,
      checklist: [
        { id: 'c1', label: 'Exterior society & building board matches address', checked: false },
        { id: 'c2', label: 'Owner present with original utility bill match', checked: false },
        { id: 'c3', label: 'Room count & furnishing match listing description', checked: false },
        { id: 'c4', label: 'Water supply, electrical & safety locks tested', checked: false },
        { id: 'c5', label: 'No unauthorized broker involvement confirmed', checked: false },
      ],
      photos: [],
      notes: '',
      result: 'Pending',
    };
    setState((prev) => ({
      ...prev,
      fieldVisits: [newTask, ...prev.fieldVisits],
      auditLogs: appendAudit(
        prev.auditLogs,
        user?.name || 'Admin (Priya Nair)',
        'Dispatched Field Visit',
        `${newTask.id} · ${prop.id}`
      ),
    }));
    pushToast('Field agent dispatched', `${newTask.id} assigned to Chirag Parmar.`);
  };

  const checkInFieldVisit = (visitId: string, coords: string) => {
    const coordsErr = validateRequired(coords, 'GPS Coordinates', 5, 100);
    if (coordsErr) {
      pushToast('Check-In Error', coordsErr, 'error');
      return;
    }
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setState((prev) => ({
      ...prev,
      fieldVisits: prev.fieldVisits.map((fv) =>
        fv.id === visitId
          ? { ...fv, checkedIn: true, gpsCoords: sanitizeText(coords, 100), checkInTime: `Today, ${now}` }
          : fv
      ),
    }));
    pushToast('Simulated GPS Check-In Recorded', coords);
  };

  const toggleFieldChecklist = (visitId: string, checklistId: string) => {
    setState((prev) => ({
      ...prev,
      fieldVisits: prev.fieldVisits.map((fv) =>
        fv.id === visitId
          ? {
              ...fv,
              checklist: fv.checklist.map((item) =>
                item.id === checklistId ? { ...item, checked: !item.checked } : item
              ),
            }
          : fv
      ),
    }));
  };

  const addFieldPhoto = (visitId: string, photoUrl: string) => {
    if (!isSafeImageUrl(photoUrl)) {
      pushToast('Invalid Photo URL', 'Only valid http(s), blob, or local asset URLs are allowed.', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      fieldVisits: prev.fieldVisits.map((fv) =>
        fv.id === visitId ? { ...fv, photos: [...fv.photos, photoUrl] } : fv
      ),
    }));
    pushToast('Site photo attached (demo)');
  };

  const updateFieldNotes = (visitId: string, notes: string) => {
    setState((prev) => ({
      ...prev,
      fieldVisits: prev.fieldVisits.map((fv) =>
        fv.id === visitId ? { ...fv, notes: notes.slice(0, 1000) } : fv
      ),
    }));
  };

  const submitFieldResult = (visitId: string, result: FieldVisitTask['result']) => {
    const visit = state.fieldVisits.find((fv) => fv.id === visitId);
    if (!visit) return;

    const checklistCompletedCount = visit.checklist.filter((c) => c.checked).length;
    const checklistTotal = visit.checklist.length;
    const validation = validateFieldResultPayload({
      result,
      checkedIn: visit.checkedIn,
      checklistCompletedCount,
      checklistTotal,
      notes: visit.notes,
    });

    if (!validation.valid) {
      pushToast('Verification Check Incomplete', validation.error, 'error');
      return;
    }

    setState((prev) => ({
      ...prev,
      fieldVisits: prev.fieldVisits.map((fv) => (fv.id === visitId ? { ...fv, result } : fv)),
      properties: prev.properties.map((p) => {
        if (p.id !== visit.propertyId) return p;
        if (result === 'Passed') {
          return {
            ...p,
            verificationLevel: 'L4',
            approvalStatus: 'Approved',
            moderationNote: 'Passed physical field inspection by Anand Field Team.',
          };
        }
        if (result === 'Failed') {
          return {
            ...p,
            approvalStatus: 'Rejected',
            moderationNote: sanitizeText(visit.notes, 600) || 'Failed on-site verification check.',
          };
        }
        return {
          ...p,
          approvalStatus: 'Needs Changes',
          moderationNote: sanitizeText(visit.notes, 600) || 'Follow-up required after site visit.',
        };
      }),
      auditLogs: appendAudit(
        prev.auditLogs,
        user?.name || 'Field Agent (Chirag Parmar)',
        `Field Visit Result → ${result}`,
        `${visit.id} · ${visit.propertyId}`
      ),
    }));

    if (getAccessToken()) {
      syncWithServer(
        `/api/agent/visits/${encodeURIComponent(visitId)}/result`,
        'POST',
        {
          propertyId: visit.propertyId,
          result,
          checkedIn: visit.checkedIn,
          checklistCompletedCount,
          checklistTotal,
          notes: sanitizeText(visit.notes, 1000),
        },
        (errMsg) => pushToast('Server Validation Rejected', errMsg, 'error')
      );
    }

    pushToast(
      `Verification submitted: ${result}`,
      result === 'Passed'
        ? `${visit.propertyId} upgraded to L4: Physically Visited & Approved.`
        : `${visit.propertyId} updated in Admin & Owner dashboards.`
    );
  };

  const toggleBoostProperty = (propertyId: string) => {
    setState((prev) => {
      const prop = prev.properties.find((p) => p.id === propertyId);
      const nextBoost = !prop?.isBoosted;
      return {
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === propertyId ? { ...p, isBoosted: nextBoost } : p
        ),
        invoices: nextBoost
          ? [
              {
                id: `INV-2026-${Math.floor(100 + Math.random() * 899)}`,
                ownerId: prop?.ownerId || 'OWN-201',
                description: `Locality Spotlight Boost (Demo) — ${propertyId}`,
                amount: 499,
                status: 'Paid',
                date: new Date().toISOString().slice(0, 10),
              },
              ...prev.invoices,
            ]
          : prev.invoices,
      };
    });
    pushToast('Demo Boost updated', 'Spotlight status toggled for your listing.');
  };

  const updatePGBedCount = (propertyId: string, optionLabel: string, delta: number) => {
    if (!Number.isFinite(delta) || Math.abs(delta) > 20) return;
    setState((prev) => ({
      ...prev,
      properties: prev.properties.map((p) => {
        if (p.id !== propertyId || !p.pgOptions) return p;
        return {
          ...p,
          pgOptions: p.pgOptions.map((opt) => {
            if (opt.label !== optionLabel) return opt;
            const nextAvail = Math.max(0, Math.min(opt.totalBeds, opt.bedsAvailable + delta));
            return { ...opt, bedsAvailable: nextAvail };
          }),
        };
      }),
    }));
  };

  const resetDemoData = () => {
    removeStorageItem(STORAGE_KEY);
    setState(getInitialPersistedState());
    if (getAccessToken()) {
      syncWithServer('/api/demo/reset', 'POST');
    }
    pushToast('Demo data reset to Anand defaults', undefined, 'info');
  };

  return (
    <MarketplaceContext.Provider
      value={{
        ...state,
        toasts,
        dismissToast,
        pushToast,
        promptLoginToast,
        setCurrentRole,
        setSelectedLocality,
        updateAuthFlow,
        toggleSaveProperty,
        addSavedSearch,
        deleteSavedSearch,
        createProperty,
        updateProperty,
        deleteProperty,
        submitEnquiry,
        sendChatMessage,
        bookVisit,
        updateVisitStatus,
        toggleRoommateConnect,
        updateMyRoommateProfile,
        addReview,
        createSupportTicket,
        resolveSupportTicket,
        markNotificationRead,
        markAllNotificationsRead,
        moderateProperty,
        updateUserStatus,
        reviewDocument,
        reviewVideo,
        submitReportOrAppeal,
        updateReportAppealStatus,
        toggleGeoLocality,
        dispatchFieldVisit,
        checkInFieldVisit,
        toggleFieldChecklist,
        addFieldPhoto,
        updateFieldNotes,
        submitFieldResult,
        toggleBoostProperty,
        updatePGBedCount,
        resetDemoData,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error('useMarketplace must be used inside MarketplaceProvider');
  return ctx;
}
