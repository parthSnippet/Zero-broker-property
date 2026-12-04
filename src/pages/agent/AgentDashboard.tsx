import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ClipboardCheck, MapPin, Navigation } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { verificationService } from '../../services/verificationService';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { buildAgentNavItems } from './agentNav';

export const AgentDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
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
      activeTab="overview"
      onSelectTab={() => {}}
      headerAction={
        <Link to="/agent/tasks">
          <Button variant="primary" size="small" icon={<ClipboardCheck className="w-3.5 h-3.5" />}>
            Open Verification Tasks
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
            Your Field Operations Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Physical L4 property inspections across Vallabh Vidyanagar, Bakrol, and Karamsad.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Assigned Visits', value: stats.totalAssigned, to: '/agent/properties' },
            { label: 'Pending Inspections', value: stats.pendingCount, to: '/agent/tasks' },
            { label: 'Passed (L4 Verified)', value: stats.passedCount, to: '/agent/tasks' },
            { label: 'GPS Checked In', value: stats.checkedInCount, to: '/agent/tasks' },
          ].map((k) => (
            <button
              key={k.label}
              type="button"
              onClick={() => navigate(k.to)}
              className="text-left bg-white border border-[#E5E7EB] rounded-xl p-3.5 sm:p-5 hover:border-[#F26522] transition-colors min-w-0"
            >
              <div className="text-xs text-[#6B7280]">{k.label}</div>
              <div className="mt-1.5 sm:mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F26522] tabular-nums">
                {k.value}
              </div>
            </button>
          ))}
        </div>

        <Card padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[#111111]">
              Today&apos;s Scheduled Field Schedule
            </h2>
            <Link to="/agent/tasks" className="text-xs font-semibold text-[#F26522] hover:underline">
              Start Inspections →
            </Link>
          </div>
          <div className="space-y-3">
            {assignedVisits.map((fv) => (
              <div
                key={fv.id}
                className="p-3.5 sm:p-4 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs font-mono font-semibold text-[#F26522]">
                    {fv.id} · {fv.propertyId} · {fv.scheduledSlot}
                  </div>
                  <div className="font-display text-sm font-bold text-[#111111] mt-0.5">
                    {fv.propertyTitle}
                  </div>
                  <div className="text-xs text-[#6B7280] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[#F26522] shrink-0" />
                    <span className="truncate">{fv.locality} · Owner: {fv.ownerName}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {fv.checkedIn && (
                    <Badge variant="orange" size="sm" icon={<Navigation className="w-3 h-3" />}>
                      GPS Checked In
                    </Badge>
                  )}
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
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};
