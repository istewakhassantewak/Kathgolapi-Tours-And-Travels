'use client';

import React, { useState } from 'react';
import { Check, Eye, EyeOff, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { evaluatePassword } from '@/lib/password';

interface PasswordInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete = 'current-password',
  required = false,
  disabled = false,
  className = '',
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const { dict } = useLanguage();

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || dict.auth.password}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        className={`w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-base sm:text-sm text-[#0F172A] bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0] disabled:bg-slate-50 disabled:text-[#64748B] ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        disabled={disabled}
        aria-label={visible ? dict.auth.hidePassword : dict.auth.showPassword}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 inline-flex items-center justify-center rounded-[8px] text-[#64748B] hover:text-[#12306B] hover:bg-slate-100 disabled:opacity-50"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export function PasswordStrengthMeter({
  password,
  email,
}: {
  password: string;
  email?: string;
}) {
  const { dict } = useLanguage();
  const result = evaluatePassword(password, email);

  const barColors: Record<number, string> = {
    0: 'bg-red-500',
    1: 'bg-red-500',
    2: 'bg-amber-500',
    3: 'bg-[#2B6CB0]',
    4: 'bg-[#16A34A]',
  };

  const textColors: Record<number, string> = {
    0: 'text-[#DC2626]',
    1: 'text-[#DC2626]',
    2: 'text-[#9A6E12]',
    3: 'text-[#12306B]',
    4: 'text-[#16A34A]',
  };

  const scoreLabels: Record<number, string> = {
    0: dict.auth.strengthWeak,
    1: dict.auth.strengthWeak,
    2: dict.auth.strengthFair,
    3: dict.auth.strengthGood,
    4: dict.auth.strengthStrong,
  };

  const items = [
    { key: 'length', ok: result.checks.length, label: dict.auth.ruleLength },
    { key: 'upper', ok: result.checks.upper, label: dict.auth.ruleUpper },
    { key: 'lower', ok: result.checks.lower, label: dict.auth.ruleLower },
    { key: 'number', ok: result.checks.number, label: dict.auth.ruleNumber },
    { key: 'symbol', ok: result.checks.symbol, label: dict.auth.ruleSymbol },
    { key: 'notCommon', ok: result.checks.notCommon && result.checks.notEmailPart, label: dict.auth.ruleNotCommon },
  ];

  return (
    <div className="mt-2.5 space-y-2 rounded-[10px] bg-[#F5F8FC] border border-slate-200/80 p-3">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-[#64748B]">{dict.auth.strengthLabel}</span>
        <span className={`font-semibold ${password ? textColors[result.score] : 'text-[#64748B]'}`}>
          {password ? scoreLabels[result.score] || result.label : dict.auth.notEntered}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => {
          const filled = Boolean(password) && result.score >= step;
          return (
            <div
              key={step}
              className={`h-1.5 rounded-full transition-colors ${filled ? barColors[result.score] : 'bg-slate-200'}`}
            />
          );
        })}
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1">
        {items.map((item) => (
          <li
            key={item.key}
            className={`flex items-center gap-1.5 text-[11px] ${
              !password
                ? 'text-[#64748B]'
                : item.ok
                  ? 'text-[#16A34A] font-medium'
                  : 'text-[#64748B]'
            }`}
          >
            {item.ok && password ? (
              <Check className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <X className="w-3.5 h-3.5 shrink-0 text-slate-400" />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
