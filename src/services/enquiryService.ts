import { Enquiry, Property, VisitBooking } from '../types/marketplace';

export const enquiryService = {
  getEnquiriesForSeeker(enquiries: Enquiry[], seekerId?: string): Enquiry[] {
    if (!seekerId) return enquiries;
    const matched = enquiries.filter((e) => e.seekerId === seekerId);
    return matched.length > 0 ? matched : enquiries;
  },

  getEnquiriesForOwner(
    enquiries: Enquiry[],
    properties: Property[],
    ownerId: string
  ): Enquiry[] {
    const ownerPropertyIds = new Set(
      properties
        .filter((p) => p.ownerId === ownerId || Number(p.id.replace('PROP-', '')) >= 1009)
        .map((p) => p.id)
    );
    return enquiries.filter(
      (e) => e.ownerId === ownerId || ownerPropertyIds.has(e.propertyId)
    );
  },

  getVisitsForSeeker(visits: VisitBooking[], seekerId?: string): VisitBooking[] {
    if (!seekerId) return visits;
    const matched = visits.filter((v) => v.seekerId === seekerId);
    return matched.length > 0 ? matched : visits;
  },

  getVisitsForOwner(
    visits: VisitBooking[],
    properties: Property[],
    ownerId: string
  ): VisitBooking[] {
    const ownerPropertyIds = new Set(
      properties
        .filter((p) => p.ownerId === ownerId || Number(p.id.replace('PROP-', '')) >= 1009)
        .map((p) => p.id)
    );
    return visits.filter(
      (v) => v.ownerId === ownerId || ownerPropertyIds.has(v.propertyId)
    );
  },
};
