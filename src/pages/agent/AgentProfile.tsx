import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { verificationService } from '../../services/verificationService';
import { VerificationBadge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Input } from '../../components/common/Input';
import { buildAgentNavItems } from './agentNav';

export const AgentProfile: React.FC = () => {
  const { user } = useAuth();
  const { fieldVisits, pushToast } = useMarketplace();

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
      activeTab="profile"
      onSelectTab={() => {}}
    >
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111111]">Field Agent Profile</h1>
          <p className="text-sm text-[#6B7280] mt-1">
            Authorized Anand &amp; Vallabh Vidyanagar physical property verification inspector.
          </p>
        </div>

        <Card padding="md" background="tint" className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-[#F26522] shrink-0" />
            <div className="text-xs text-[#111111]">
              <strong>Active Inspector · {user?.id || 'AGT-401'}</strong> — Authorized for L4 physical checks and MGVCL document match.
            </div>
          </div>
          <VerificationBadge level={user?.verificationLevel || 'L4'} showFull />
        </Card>

        <Card padding="md" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Agent Name" disabled value={user?.name || 'Chirag Parmar'} />
            <Input
              label="Assigned Zone"
              disabled
              value={`${user?.locality || 'Anand'}, Gujarat`}
            />
            <Input label="Email" disabled value={user?.email || 'agent@zerobroker.demo'} />
            <Input label="Contact" disabled value={user?.phone || '+91 98251 00401'} />
          </div>
          <Button
            variant="primary"
            onClick={() => pushToast('Agent availability status synced')}
          >
            Sync Availability Status
          </Button>
        </Card>
      </div>
    </DashboardLayout>
  );
};
