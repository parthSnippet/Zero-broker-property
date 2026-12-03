import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { Button } from '../../components/common/Button';
import { ListingWizard } from './ListingWizard';
import { buildOwnerNavItems } from './ownerNav';

export const AddProperty: React.FC = () => {
  const { user } = useAuth();
  const { properties, enquiries, visits } = useMarketplace();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const ownerId = user?.id || 'OWN-201';
  const stats = dashboardService.getOwnerStats({
    properties,
    enquiries,
    visits,
    ownerId,
  });

  const navItems = buildOwnerNavItems(
    {
      listingsCount: stats.totalListings,
      leadsCount: stats.leadCount,
    },
    true
  );

  return (
    <DashboardLayout
      portalTitle="Property Owner Portal"
      userName={user?.name || 'Rameshbhai Patel'}
      userSubtitle={`${ownerId} · ${user?.verificationLevel || 'L2'} Owner Verified · ${user?.locality || 'Vallabh Vidyanagar'}`}
      navItems={navItems}
      activeTab="add"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/owner/properties">
          <Button variant="outline" size="small" icon={<ArrowLeft className="w-3.5 h-3.5" />}>
            My Properties
          </Button>
        </Link>
      }
    >
      <ListingWizard
        presetPG={searchParams.get('type') === 'pg'}
        onComplete={() => navigate('/owner/properties')}
        onCancel={() => navigate('/owner/properties')}
      />
    </DashboardLayout>
  );
};
