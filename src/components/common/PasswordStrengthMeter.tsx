import React from 'react';
import { Check, Circle } from 'lucide-react';
import { getPasswordStrength } from '../../utils/validators';

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const strength = getPasswordStrength(password);

  const rules = [
    { label: 'At least 6 characters', met: strength.checks.minLength },
    { label: 'One capital letter (A–Z)', met: strength.checks.hasUppercase },
    { label: 'One special character (@#$!...)', met: strength.checks.hasSpecialChar },
  ];

  return (
    <div
      className="p-3 rounded-lg bg-[#F7F7F5] border border-[#E5E7EB] space-y-2.5"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#6B7280]">Password Strength</span>
        <span className={`font-semibold ${strength.textColorClass}`}>
          {strength.label}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={`h-1.5 rounded-full transition-colors duration-200 ${
              strength.score >= segment ? strength.barColorClass : 'bg-[#E5E7EB]'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-0.5">
        {rules.map((rule) => (
          <div
            key={rule.label}
            className={`flex items-center gap-1.5 text-[11px] font-medium ${
              rule.met ? 'text-emerald-700' : 'text-[#6B7280]'
            }`}
          >
            {rule.met ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="w-3 h-3 text-[#6B7280]/50 shrink-0" />
            )}
            <span>{rule.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
