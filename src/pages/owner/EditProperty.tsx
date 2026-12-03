import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { propertyService } from '../../services/propertyService';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';
import { ListingWizard } from './ListingWizard';
import { buildOwnerNavItems } from './ownerNav';

export const EditProperty: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { properties, enquiries, visits } = useMarketplace();

  const ownerId = user?.id || 'OWN-201';
  const targetProperty = propertyService.getPropertyById(properties, id);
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
      activeTab="edit"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/owner/properties">
          <Button variant="outline" size="small" icon={<ArrowLeft className="w-3.5 h-3.5" />}>
            Back to Properties
          </Button>
        </Link>
      }
    >
      {!targetProperty ? (
        <EmptyState
          headingLevel="h1"
          title="Property Listing Not Found"
          description="Select one of your active properties to update photos, pricing, or amenities."
          action={
            <Link to="/owner/properties">
              <Button variant="primary">View My Properties</Button>
            </Link>
          }
        />
      ) : (
        <ListingWizard
          initialProperty={targetProperty}
          onComplete={() => navigate('/owner/properties')}
          onCancel={() => navigate('/owner/properties')}
        />
      )}
    </DashboardLayout>
  );
};
