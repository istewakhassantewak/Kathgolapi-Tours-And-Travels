'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  COUNTRIES_WITH_ANY,
  getCountryByCode,
  ISO_COUNTRIES,
} from '@/lib/countries';

interface CountrySelectProps {
  id: string;
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  className?: string;
  includeAny?: boolean;
}

export function CountrySelect({
  id,
  value,
  onChange,
  disabled = false,
  className = '',
  includeAny = false,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const options = includeAny ? COUNTRIES_WITH_ANY : ISO_COUNTRIES;
  const selected =
    value && (includeAny || value.trim().toUpperCase() !== 'ANY')
      ? getCountryByCode(value)
      : null;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q)
    );
  }, [search, options]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch('');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setSearch('');
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [open]);

  const handleSelect = (code: string) => {
    onChange(code);
    setOpen(false);
    setSearch('');
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-w-0 min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-left bg-white border border-slate-200 rounded-[10px] flex items-center justify-between gap-2 focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0] disabled:bg-slate-50 disabled:text-[#64748B] ${className}`}
      >
        <span className={`truncate ${selected ? 'text-[#0F172A]' : 'text-slate-400'}`}>
          {selected
            ? selected.code === 'ANY'
              ? selected.name
              : `${selected.name} (${selected.code})`
            : 'Select country'}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute z-40 mt-1.5 w-full bg-white border border-slate-200 rounded-[12px] shadow-[0_12px_32px_rgba(18,48,107,0.16)] overflow-hidden">
          <div className="p-2 border-b border-slate-100 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filtered.length > 0) {
                  e.preventDefault();
                  handleSelect(filtered[0].code);
                }
              }}
              placeholder="Search country..."
              aria-label="Search country"
              className="w-full min-h-[40px] pl-8 pr-3 py-1.5 text-base sm:text-sm bg-[#F5F8FC] border border-slate-200 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0]"
            />
          </div>
          <ul
            role="listbox"
            aria-label="Countries"
            className="max-h-60 overflow-y-auto divide-y divide-slate-50"
          >
            {filtered.length === 0 ? (
              <li className="px-3.5 py-3 text-xs text-[#64748B]">No country found.</li>
            ) : (
              filtered.map((country) => {
                const isSelected = country.code === selected?.code;
                return (
                  <li key={country.code} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onClick={() => handleSelect(country.code)}
                      className={`w-full min-h-[40px] px-3.5 py-2 text-sm text-left flex items-center justify-between gap-2 transition-colors ${
                        isSelected
                          ? 'bg-[#E8F1FB] text-[#12306B] font-semibold'
                          : 'text-[#0F172A] hover:bg-[#F5F8FC]'
                      }`}
                    >
                      <span className="truncate">
                        {country.name}
                        {country.code !== 'ANY' && (
                          <>
                            {' '}
                            <span className="text-xs text-[#64748B] font-normal">({country.code})</span>
                          </>
                        )}
                      </span>
                      {isSelected && <Check className="w-4 h-4 text-[#12306B] shrink-0" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
