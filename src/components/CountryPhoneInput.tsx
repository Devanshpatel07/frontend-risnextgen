'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Globe, Search } from 'lucide-react';
import {
  ALL_COUNTRIES,
  CountryOption,
  detectDefaultCountry,
  splitInternationalPhone
} from '@/utils/countries';

interface CountryPhoneInputProps {
  value: string;
  onChange: (fullInternationalPhone: string, selectedCountry: CountryOption) => void;
  onCountryChange?: (country: CountryOption) => void;
  required?: boolean;
  placeholder?: string;
  className?: string;
}

export function CountryPhoneInput({
  value,
  onChange,
  onCountryChange,
  required = false,
  placeholder = '98765 43210',
  className = ''
}: CountryPhoneInputProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryOption>(ALL_COUNTRIES[0]);
  const [localNumber, setLocalNumber] = useState<string>('');
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  // Auto-detect browser country safely after client mount to prevent SSR hydration mismatch
  useEffect(() => {
    if (!value) {
      setSelectedCountry(detectDefaultCountry());
    }
  }, []);

  // Sync inbound value updates cleanly when pre-filled from user profile
  useEffect(() => {
    if (!value) return;
    const parsed = splitInternationalPhone(value);
    if (parsed.localNumber !== localNumber || parsed.country.iso !== selectedCountry.iso) {
      setSelectedCountry(parsed.country);
      setLocalNumber(parsed.localNumber);
    }
  }, [value]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_COUNTRIES;
    return ALL_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.iso.toLowerCase().includes(q)
    );
  }, [query]);

  const emitChange = (country: CountryOption, digits: string) => {
    const clean = digits.replace(/[^\d\s-]/g, '');
    setLocalNumber(clean);
    const trimmed = clean.trim();
    const combined = trimmed ? `${country.dialCode} ${trimmed}` : '';
    onChange(combined, country);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="flex rounded-xl border border-[#D8E8F8] bg-white focus-within:ring-2 focus-within:ring-[#00A8F0]">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Choose country phone code"
          className="px-2.5 py-2.5 bg-[#F8FBFE] border-r border-[#D8E8F8] rounded-l-xl flex items-center gap-1.5 text-xs font-semibold text-[#0A1A33] hover:bg-[#EAF5FF] shrink-0 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-[#0B3A8C] hidden sm:inline" />
          <span className="font-mono text-[11px] font-bold text-[#0B3A8C]">
            {selectedCountry.iso}
          </span>
          <span>{selectedCountry.dialCode}</span>
          <ChevronDown className="w-3.5 h-3.5 text-[#5B6B82]" />
        </button>

        <input
          type="tel"
          required={required}
          value={localNumber}
          onChange={(e) => emitChange(selectedCountry, e.target.value)}
          placeholder={placeholder}
          minLength={5}
          maxLength={18}
          className="flex-1 min-w-0 px-3 py-2.5 rounded-r-xl text-sm text-[#0A1A33] focus:outline-none bg-transparent"
        />
      </div>

      {open && (
        <div className="absolute left-0 top-full mt-1.5 z-50 w-72 max-w-[calc(100vw-2rem)] bg-white rounded-xl border border-[#D8E8F8] shadow-xl overflow-hidden">
          <div className="p-2 border-b border-[#E2E8F0] bg-[#F8FAFC]">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#5B6B82] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country or +code..."
                className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs focus:outline-none focus:ring-1 focus:ring-[#00A8F0]"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
            {filteredCountries.length === 0 ? (
              <div className="p-3 text-xs text-center text-[#5B6B82]">
                No matching countries found.
              </div>
            ) : (
              filteredCountries.map((country) => {
                const isActive = country.iso === selectedCountry.iso;
                return (
                  <button
                    key={`${country.iso}-${country.dialCode}`}
                    type="button"
                    onClick={() => {
                      setSelectedCountry(country);
                      setOpen(false);
                      setQuery('');
                      onCountryChange?.(country);
                      emitChange(country, localNumber);
                    }}
                    className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between gap-2 hover:bg-[#EAF5FF] cursor-pointer ${
                      isActive ? 'bg-[#EAF5FF] font-bold text-[#0B3A8C]' : 'text-[#0A1A33]'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono text-[11px] text-[#5B6B82] mr-2">
                        {country.iso}
                      </span>
                      {country.name}
                    </span>
                    <span className="font-mono font-semibold text-[#0B3A8C] shrink-0">
                      {country.dialCode}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
