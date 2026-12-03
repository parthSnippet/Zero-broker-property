import {
  Bell,
  Bookmark,
  Calendar,
  FileText,
  Heart,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Star,
  UserCheck,
  Users,
  Settings,
} from 'lucide-react';
import { DashboardNavItem } from '../../components/layout/DashboardSidebar';

interface SeekerNavCounts {
  enquiriesCount: number;
  savedCount: number;
  visitsCount: number;
  unreadNotifications: number;
}

export function buildSeekerNavItems(
  counts: SeekerNavCounts,
  useRouteLinks = false
): DashboardNavItem[] {
  return [
    {
      id: 'overview',
      label: 'Overview',
      icon: LayoutDashboard,
      ...(useRouteLinks ? { to: '/seeker' } : {}),
    },
    {
      id: 'requests',
      label: 'My Enquiries',
      icon: FileText,
      badgeCount: counts.enquiriesCount,
      to: '/seeker/enquiries',
    },
    {
      id: 'chats',
      label: 'Chats',
      icon: MessageSquare,
      ...(useRouteLinks ? { to: '/seeker?tab=chats' } : {}),
    },
    {
      id: 'saved',
      label: 'Saved Listings',
      icon: Heart,
      badgeCount: counts.savedCount,
      to: '/seeker/saved',
    },
    {
      id: 'searches',
      label: 'Saved Searches',
      icon: Bookmark,
      ...(useRouteLinks ? { to: '/seeker?tab=searches' } : {}),
    },
    {
      id: 'visits',
      label: 'Upcoming Visits',
      icon: Calendar,
      badgeCount: counts.visitsCount,
      ...(useRouteLinks ? { to: '/seeker?tab=visits' } : {}),
    },
    {
      id: 'rm-profile',
      label: 'Profile & Roommate',
      icon: UserCheck,
      to: '/seeker/profile',
    },
    {
      id: 'rm-matches',
      label: 'Roommate Matches',
      icon: Users,
      ...(useRouteLinks ? { to: '/seeker?tab=rm-matches' } : {}),
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: Star,
      ...(useRouteLinks ? { to: '/seeker?tab=reviews' } : {}),
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badgeCount: counts.unreadNotifications,
      ...(useRouteLinks ? { to: '/seeker?tab=notifications' } : {}),
    },
    {
      id: 'support',
      label: 'Support Tickets',
      icon: HelpCircle,
      ...(useRouteLinks ? { to: '/seeker?tab=support' } : {}),
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
      ...(useRouteLinks ? { to: '/seeker?tab=settings' } : {}),
    },
  ];
}
