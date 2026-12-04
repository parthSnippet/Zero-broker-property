import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getDashboardRouteForRole, ROLE_LABELS } from '../routes/routeConfig';
import { UserRole } from '../types/marketplace';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';

interface AccessDeniedProps {
  requiredRoles?: UserRole[];
}

export const AccessDenied: React.FC<AccessDeniedProps> = ({ requiredRoles }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSwitchRole = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center px-3.5 sm:px-4 py-8 sm:py-12">
      <Card padding="lg" className="max-w-lg w-full text-center">
        <div className="w-12 h-12 sm:w-14 sm:h-14 mx-auto rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-center justify-center">
          <ShieldAlert className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>

        <h1 className="mt-4 sm:mt-5 font-display text-xl sm:text-2xl font-bold text-[#111111]">
          Access Restricted for Your Role
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-[#6B7280] leading-relaxed">
          You do not have permission to view this portal section.
          {requiredRoles && requiredRoles.length > 0 && (
            <>
              {' '}
              This route is restricted to{' '}
              <strong className="text-[#111111]">
                {requiredRoles.map((r) => ROLE_LABELS[r]).join(' / ')}
              </strong>{' '}
              accounts.
            </>
          )}
        </p>

        {user && (
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] text-xs text-[#6B7280] max-w-full">
            <span>Signed in as</span>
            <strong className="text-[#111111]">{user.name}</strong>
            <Badge variant="orange" size="sm">
              {ROLE_LABELS[user.role]}
            </Badge>
          </div>
        )}

        <div className="mt-6 sm:mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          {user && (
            <Button
              variant="primary"
              onClick={() => navigate(getDashboardRouteForRole(user.role))}
            >
              Go to My {ROLE_LABELS[user.role]} Dashboard
            </Button>
          )}
          <Button
            variant="outline"
            icon={<LogOut className="w-4 h-4" />}
            onClick={handleSwitchRole}
          >
            Logout &amp; Switch Role
          </Button>
        </div>

        <div className="mt-5">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B7280] hover:text-[#F26522]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Public Marketplace
          </Link>
        </div>
      </Card>
    </div>
  );
};
