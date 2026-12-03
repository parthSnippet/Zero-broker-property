import {
  AlertTriangle,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  Settings,
  Users,
} from 'lucide-react';
import { DashboardNavItem } from '../../components/layout/DashboardSidebar';

interface AdminNavCounts {
  pendingListings: number;
  pendingVerifications: number;
  openReportsAndTickets: number;
}

export function buildAdminNavItems(counts: AdminNavCounts): DashboardNavItem[] {
  return [
    {
      id: 'kpi',
      label: 'KPI Dashboard',
      icon: LayoutDashboard,
      to: '/admin',
    },
    {
      id: 'moderation',
      label: 'Manage Properties',
      icon: ClipboardList,
      badgeCount: counts.pendingListings,
      to: '/admin/properties',
    },
    {
      id: 'users',
      label: 'Manage Users & Risk',
      icon: Users,
      to: '/admin/users',
    },
    {
      id: 'verifications',
      label: 'Verifications & Field',
      icon: FileCheck2,
      badgeCount: counts.pendingVerifications,
      to: '/admin/verifications',
    },
    {
      id: 'reports',
      label: 'Reports & Helpdesk',
      icon: AlertTriangle,
      badgeCount: counts.openReportsAndTickets,
      to: '/admin/reports',
    },
    {
      id: 'settings',
      label: 'Geo, Audit & Settings',
      icon: Settings,
      to: '/admin/settings',
    },
  ];
}
