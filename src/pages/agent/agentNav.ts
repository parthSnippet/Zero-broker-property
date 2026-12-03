import {
  Building2,
  ClipboardCheck,
  LayoutDashboard,
  UserCheck,
} from 'lucide-react';
import { DashboardNavItem } from '../../components/layout/DashboardSidebar';

interface AgentNavCounts {
  pendingCount: number;
  assignedCount: number;
}

export function buildAgentNavItems(counts: AgentNavCounts): DashboardNavItem[] {
  return [
    {
      id: 'overview',
      label: 'Agent Overview',
      icon: LayoutDashboard,
      to: '/agent',
    },
    {
      id: 'properties',
      label: 'Assigned Properties',
      icon: Building2,
      badgeCount: counts.assignedCount,
      to: '/agent/properties',
    },
    {
      id: 'tasks',
      label: 'Verification Tasks',
      icon: ClipboardCheck,
      badgeCount: counts.pendingCount,
      to: '/agent/tasks',
    },
    {
      id: 'profile',
      label: 'Agent Profile',
      icon: UserCheck,
      to: '/agent/profile',
    },
  ];
}
