import { UserRole } from '../types/marketplace';

export const ROLE_LABELS: Record<UserRole, string> = {
  seeker: 'Seeker',
  owner: 'Owner',
  admin: 'Admin',
  agent: 'Field Agent',
};

export const ROLE_DASHBOARD_ROUTES: Record<UserRole, string> = {
  seeker: '/seeker',
  owner: '/owner',
  admin: '/admin',
  agent: '/agent',
};

export const ROLE_ROUTE_PERMISSIONS: Record<string, UserRole[]> = {
  '/seeker': ['seeker'],
  '/seeker/saved': ['seeker'],
  '/seeker/enquiries': ['seeker'],
  '/seeker/profile': ['seeker'],
  '/owner': ['owner'],
  '/owner/properties': ['owner'],
  '/owner/add': ['owner'],
  '/owner/edit': ['owner'],
  '/owner/enquiries': ['owner'],
  '/owner/profile': ['owner'],
  '/admin': ['admin'],
  '/admin/users': ['admin'],
  '/admin/properties': ['admin'],
  '/admin/verifications': ['admin'],
  '/admin/reports': ['admin'],
  '/admin/settings': ['admin'],
  '/agent': ['agent'],
  '/agent/properties': ['agent'],
  '/agent/tasks': ['agent'],
  '/agent/profile': ['agent'],
};

export function getDashboardRouteForRole(role: UserRole): string {
  return ROLE_DASHBOARD_ROUTES[role] || '/';
}
