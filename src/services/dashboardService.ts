import {
  DocumentReviewItem,
  Enquiry,
  FieldVisitTask,
  Property,
  ReportAppealItem,
  RoommateProfile,
  SupportTicket,
  UserAccount,
  VideoReviewItem,
  VisitBooking,
} from '../types/marketplace';
import { propertyService } from './propertyService';
import { enquiryService } from './enquiryService';

export const dashboardService = {
  getSeekerStats(params: {
    enquiries: Enquiry[];
    savedIds: string[];
    visits: VisitBooking[];
    roommates: RoommateProfile[];
  }) {
    return {
      activeEnquiries: params.enquiries.length,
      savedCount: params.savedIds.length,
      upcomingVisits: params.visits.filter((v) => v.status !== 'Cancelled').length,
      roommateMatches: params.roommates.length,
    };
  },

  getOwnerStats(params: {
    properties: Property[];
    enquiries: Enquiry[];
    visits: VisitBooking[];
    ownerId: string;
  }) {
    const ownerListings = propertyService.getOwnerProperties(params.properties, params.ownerId);
    const ownerLeads = enquiryService.getEnquiriesForOwner(
      params.enquiries,
      params.properties,
      params.ownerId
    );
    const ownerVisits = enquiryService.getVisitsForOwner(
      params.visits,
      params.properties,
      params.ownerId
    );
    return {
      totalListings: ownerListings.length,
      pendingApproval: ownerListings.filter((p) => p.approvalStatus !== 'Approved').length,
      approvedListings: ownerListings.filter((p) => p.approvalStatus === 'Approved').length,
      leadCount: ownerLeads.length,
      visitCount: ownerVisits.length,
      totalViews: ownerListings.reduce((acc, item) => acc + item.viewsCount, 0),
    };
  },

  getAdminStats(params: {
    properties: Property[];
    enquiries: Enquiry[];
    users: UserAccount[];
    reportsAppeals: ReportAppealItem[];
    tickets: SupportTicket[];
    docReviews: DocumentReviewItem[];
    videoReviews: VideoReviewItem[];
  }) {
    const pendingListings = params.properties.filter((p) => p.approvalStatus !== 'Approved');
    const openReports = params.reportsAppeals.filter(
      (r) => r.status === 'Open' || r.status === 'Under Review'
    );
    const openTickets = params.tickets.filter((t) => t.status !== 'Resolved');
    const pendingDocs = params.docReviews.filter((d) => d.status === 'Pending');
    const pendingVideos = params.videoReviews.filter((v) => v.status === 'Pending');

    return {
      totalProperties: params.properties.length,
      pendingListingsCount: pendingListings.length,
      activeEnquiries: params.enquiries.length,
      openReportsAndTickets: openReports.length + openTickets.length,
      totalUsers: params.users.length,
      pendingVerifications: pendingDocs.length + pendingVideos.length,
    };
  },

  getAgentStats(fieldVisits: FieldVisitTask[]) {
    return {
      totalAssigned: fieldVisits.length,
      pendingCount: fieldVisits.filter((v) => v.result === 'Pending').length,
      passedCount: fieldVisits.filter((v) => v.result === 'Passed').length,
      checkedInCount: fieldVisits.filter((v) => v.checkedIn).length,
    };
  },
};
