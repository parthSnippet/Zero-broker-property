import React from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { verificationService } from '../../services/verificationService';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Table } from '../../components/common/Table';
import { buildAgentNavItems } from './agentNav';

export const AssignedProperties: React.FC = () => {
  const { user } = useAuth();
  const { fieldVisits } = useMarketplace();

  const assignedVisits = verificationService.getFieldVisitsForAgent(
    fieldVisits,
    user?.id || 'AGT-401'
  );
  const stats = dashboardService.getAgentStats(assignedVisits);
  const navItems = buildAgentNavItems({
    pendingCount: stats.pendingCount,
    assignedCount: stats.totalAssigned,
  });

  return (
    <DashboardLayout
      portalTitle="Field Verification Portal"
      userName={user?.name || 'Chirag Parmar'}
      userSubtitle={`${user?.id || 'AGT-401'} · Anand & V V Nagar Zone`}
      navItems={navItems}
      activeTab="properties"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/agent/tasks">
          <Button variant="primary" size="small" icon={<ClipboardCheck className="w-3.5 h-3.5" />}>
            Open Verification Tasks
          </Button>
        </Link>
      }
    >
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Assigned Anand Properties ({assignedVisits.length})
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Properties scheduled for L4 physical ownership and safety inspection.
          </p>
        </div>

        <Table
          data={assignedVisits}
          rowKey={(fv) => fv.id}
          columns={[
            {
              key: 'visit',
              header: 'Visit & Slot',
              render: (fv) => (
                <div>
                  <div className="font-mono text-xs font-semibold text-[#F26522]">{fv.id}</div>
                  <div className="text-xs text-[#6B7280]">{fv.scheduledSlot}</div>
                </div>
              ),
            },
            {
              key: 'property',
              header: 'Property & Address',
              render: (fv) => (
                <div>
                  <div className="font-semibold text-[#111111]">{fv.propertyTitle}</div>
                  <div className="text-xs text-[#6B7280]">{fv.address}</div>
                </div>
              ),
            },
            {
              key: 'owner',
              header: 'Owner',
              render: (fv) => (
                <div>
                  <div className="text-xs font-medium text-[#111111]">{fv.ownerName}</div>
                  <div className="text-xs font-mono text-[#6B7280]">{fv.ownerPhoneMasked}</div>
                </div>
              ),
            },
            {
              key: 'result',
              header: 'Status',
              render: (fv) => (
                <Badge
                  variant={
                    fv.result === 'Passed'
                      ? 'success'
                      : fv.result === 'Failed'
                      ? 'danger'
                      : 'warning'
                  }
                  size="sm"
                >
                  {fv.result}
                </Badge>
              ),
            },
          ]}
          actions={(fv) => (
            <Link to={`/agent/tasks?visit=${fv.id}`}>
              <Button variant="primary" size="small">
                Inspect
              </Button>
            </Link>
          )}
        />
      </div>
    </DashboardLayout>
  );
};
