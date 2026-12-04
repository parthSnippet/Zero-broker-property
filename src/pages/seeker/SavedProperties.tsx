import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { savedPropertyService } from '../../services/savedPropertyService';
import { PropertyCard } from '../../components/property/PropertyCard';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { buildSeekerNavItems } from './seekerNav';

export const SavedProperties: React.FC = () => {
  const { user } = useAuth();
  const {
    properties,
    savedPropertyIds,
    enquiries,
    visits,
    roommates,
    notifications,
  } = useMarketplace();

  const savedProperties = savedPropertyService.getSavedProperties(properties, savedPropertyIds);
  const unreadCount = notifications.filter(
    (n) => (n.targetRole === 'seeker' || n.targetRole === 'all') && !n.read
  ).length;

  const stats = dashboardService.getSeekerStats({
    enquiries,
    savedIds: savedPropertyIds,
    visits,
    roommates,
  });

  const navItems = buildSeekerNavItems(
    {
      enquiriesCount: stats.activeEnquiries,
      savedCount: stats.savedCount,
      visitsCount: stats.upcomingVisits,
      unreadNotifications: unreadCount,
    },
    true
  );

  return (
    <DashboardLayout
      portalTitle="Property Seeker Portal"
      userName={user?.name || 'Aarav Joshi'}
      userSubtitle={`${user?.phone || '+91 97240 00112'} · ${user?.verificationLevel || 'L1'} Verified Seeker`}
      navItems={navItems}
      activeTab="saved"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/browse">
          <Button variant="primary" size="small" icon={<Search className="w-3.5 h-3.5" />}>
            Browse Homes
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
              Saved Properties ({savedProperties.length})
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Shortlisted zero-brokerage flats, rooms, and PGs in Anand.
            </p>
          </div>
          <Link to="/browse">
            <Button variant="outline" size="small">
              Add More Properties
            </Button>
          </Link>
        </div>

        {savedProperties.length === 0 ? (
          <EmptyState
            icon={<Heart className="w-6 h-6" />}
            title="You haven't shortlisted any properties yet"
            description="Tap the heart icon on any verified Anand property to save and compare it here."
            action={
              <Link to="/browse">
                <Button variant="primary">Browse Verified Properties</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {savedProperties.map((p) => (
              <PropertyCard key={p.id} property={p} headingLevel="h2" />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
