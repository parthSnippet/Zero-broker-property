import { Property } from '../types/marketplace';

export const savedPropertyService = {
  getSavedProperties(properties: Property[], savedIds: string[]): Property[] {
    return properties.filter((p) => savedIds.includes(p.id));
  },

  isPropertySaved(savedIds: string[], propertyId: string): boolean {
    return savedIds.includes(propertyId);
  },
};
