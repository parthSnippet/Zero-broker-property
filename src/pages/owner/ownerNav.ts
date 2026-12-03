import {
  BarChart3,
  BedDouble,
  Building2,
  Calendar,
  ClipboardCheck,
  Edit3,
  Inbox,
  LayoutDashboard,
  PlusCircle,
  Receipt,
  Settings,
  Share2,
  Sparkles,
} from 'lucide-react';
import { DashboardNavItem } from '../../components/layout/DashboardSidebar';

interface OwnerNavCounts {
  listingsCount: number;
  leadsCount: number;
}

export function buildOwnerNavItems(
  counts: OwnerNavCounts,
  useRouteLinks = false
): DashboardNavItem[] {
  return [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      ...(useRouteLinks ? { to: '/owner' } : {}),
    },
    {
      id: 'listings',
      label: 'My Properties',
      icon: Building2,
      badgeCount: counts.listingsCount,
      to: '/owner/properties',
    },
    {
      id: 'add',
      label: 'Add Property',
      icon: PlusCircle,
      to: '/owner/add',
    },
    {
      id: 'edit',
      label: 'Edit Property',
      icon: Edit3,
      ...(useRouteLinks ? { to: '/owner?tab=edit' } : {}),
    },
    {
      id: 'approval',
      label: 'Approval Status',
      icon: ClipboardCheck,
      ...(useRouteLinks ? { to: '/owner?tab=approval' } : {}),
    },
    {
      id: 'leads',
      label: 'Lead Inbox',
      icon: Inbox,
      badgeCount: counts.leadsCount,
      to: '/owner/enquiries',
    },
    {
      id: 'visits',
      label: 'Visit Slots',
      icon: Calendar,
      ...(useRouteLinks ? { to: '/owner?tab=visits' } : {}),
    },
    {
      id: 'pg-inventory',
      label: 'PG Inventory',
      icon: BedDouble,
      ...(useRouteLinks ? { to: '/owner?tab=pg-inventory' } : {}),
    },
    {
      id: 'performance',
      label: 'Performance',
      icon: BarChart3,
      ...(useRouteLinks ? { to: '/owner?tab=performance' } : {}),
    },
    {
      id: 'boost',
      label: 'Boost & Services',
      icon: Sparkles,
      ...(useRouteLinks ? { to: '/owner?tab=boost' } : {}),
    },
    {
      id: 'invoices',
      label: 'Invoices',
      icon: Receipt,
      ...(useRouteLinks ? { to: '/owner?tab=invoices' } : {}),
    },
    {
      id: 'referrals',
      label: 'Referrals',
      icon: Share2,
      ...(useRouteLinks ? { to: '/owner?tab=referrals' } : {}),
    },
    {
      id: 'settings',
      label: 'Owner Profile',
      icon: Settings,
      to: '/owner/profile',
    },
  ];
}
