'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import {
  formatAirportLabel,
  INTERNATIONAL_AIRPORTS,
  type AirportOption,
} from '@/lib/airports';

interface AirportSelectProps {
  id: string;
  value: string;
  onChange: (formattedValue: string) => void;
  placeholder?: string;
  excludeCode?: string;
  options?: AirportOption[];
  required?: boolean;
}

export function AirportSelect({
  id,
  value,
  onChange,
  placeholder = 'Search city or airport code',
  excludeCode = '',
  options = INTERNATIONAL_AIRPORTS,
  required = false,
}: AirportSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => searchRef.current?.focus(), 20);
    const onMouseDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = options.filter((a) => !excludeCode || a.code !== excludeCode);
    if (!q) return list.slice(0, 60);
    return list
      .filter(
        (a) =>
          a.code.toLowerCase().includes(q) ||
          a.city.toLowerCase().includes(q) ||
          a.name.toLowerCase().includes(q) ||
          a.country.toLowerCase().includes(q)
      )
      .slice(0, 60);
  }, [excludeCode, options, query]);

  const handleSelect = (airport: AirportOption) => {
    onChange(formatAirportLabel(airport));
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-required={required}
        className="w-full min-w-0 min-h-[44px] px-3.5 py-2.5 text-left text-base sm:text-sm bg-white border border-slate-200 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#2B6CB0]/30 focus:border-[#2B6CB0] flex items-center justify-between gap-2"
      >
        <span className={`truncate ${value ? 'text-[#0F172A]' : 'text-slate-400'}`}>
          {value || placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute z-40 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-[12px] shadow-[0_12px_32px_rgba(18,48,107,0.16)] overflow-hidden">
          <div className="p-2 border-b border-slate-100 relative">
            <Search className="w-4 h-4 text-[#64748B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filtered.length > 0) {
                  e.preventDefault();
                  handleSelect(filtered[0]);
                }
              }}
              placeholder="Type city, country, or code (e.g. DXB)..."
              aria-label="Search airport"
              className="w-full min-h-[40px] pl-8 pr-3 py-2 text-sm text-[#0F172A] bg-[#F5F8FC] border border-slate-200 rounded-[8px] focus:outline-none focus:border-[#2B6CB0]"
            />
          </div>
          <ul role="listbox" className="max-h-60 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3.5 py-3 text-xs text-[#64748B]">No matching airports found.</li>
            ) : (
              filtered.map((airport) => {
                const label = formatAirportLabel(airport);
                const selected = value === label;
                return (
                  <li key={airport.code} role="option" aria-selected={selected}>
                    <button
                      type="button"
                      onClick={() => handleSelect(airport)}
                      className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 transition-colors ${
                        selected
                          ? 'bg-[#E8F1FB] text-[#12306B]'
                          : 'text-[#0F172A] hover:bg-[#F5F8FC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {airport.city}{' '}
                          <span className="text-xs font-normal text-[#64748B]">
                            · {airport.country}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">{airport.name}</p>
                      </div>
                      <span className="shrink-0 text-xs font-bold text-[#12306B] bg-[#F5F8FC] border border-slate-200 px-2 py-0.5 rounded-[6px] tabular-nums">
                        {airport.code}
                      </span>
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
