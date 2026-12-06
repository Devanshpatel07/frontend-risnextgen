'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { ApiService } from '@/services/api';
import { validateClientEmail } from '@/utils/validation';

interface VerifiedEmailInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  className?: string;
}

export function VerifiedEmailInput({
  value,
  onChange,
  required = true,
  placeholder = 'yourname@gmail.com',
  className = ''
}: VerifiedEmailInputProps) {
  const [status, setStatus] = useState<'idle' | 'checking' | 'valid' | 'invalid'>('idle');
  const [statusMsg, setStatusMsg] = useState('');
  const [isGoogleMail, setIsGoogleMail] = useState(false);
  const [suggestion, setSuggestion] = useState('');

  const runValidation = async (emailToVerify: string) => {
    const trimmed = emailToVerify.trim();
    if (!trimmed) {
      setStatus('idle');
      setStatusMsg('');
      setSuggestion('');
      return;
    }

    const clientCheck = validateClientEmail(trimmed);
    if (!clientCheck.valid) {
      setStatus('invalid');
      setStatusMsg(clientCheck.error || 'Invalid email ID.');
      setSuggestion(clientCheck.suggestion || '');
      return;
    }

    setSuggestion('');
    setStatus('checking');
    try {
      const res = await ApiService.validateEmail(trimmed);
      setStatus('valid');
      setIsGoogleMail(Boolean(res.isGoogleMail));
      setStatusMsg(
        res.isGoogleMail
          ? 'Verified Google / Gmail ID'
          : res.mxVerified
            ? 'Verified active mail server (MX)'
            : 'Valid email format'
      );
    } catch (err: any) {
      setStatus('invalid');
      setStatusMsg(err?.message || 'Please enter a valid active email address.');
    }
  };

  return (
    <div className="space-y-1">
      <div className="relative">
        <input
          type="email"
          required={required}
          value={value}
          placeholder={placeholder}
          onChange={(e) => {
            onChange(e.target.value);
            if (status !== 'idle') {
              setStatus('idle');
              setStatusMsg('');
              setSuggestion('');
            }
          }}
          onBlur={(e) => runValidation(e.target.value)}
          className={
            className ||
            'w-full px-3.5 py-2.5 rounded-xl border border-[#D8E8F8] text-sm focus:ring-2 focus:ring-[#00A8F0] focus:outline-none'
          }
        />
      </div>

      {status === 'checking' && (
        <div className="text-[11px] text-[#5B6B82]">Verifying mail server...</div>
      )}

      {status === 'valid' && statusMsg && (
        <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
          {isGoogleMail ? (
            <Sparkles className="w-3 h-3 text-emerald-600" />
          ) : (
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          )}
          <span>{statusMsg}</span>
        </div>
      )}

      {status === 'invalid' && statusMsg && (
        <div className="text-[11px] text-rose-700 font-semibold flex flex-wrap items-center gap-1.5">
          <AlertCircle className="w-3 h-3 text-rose-600 shrink-0" />
          <span>{statusMsg}</span>
          {suggestion && (
            <button
              type="button"
              onClick={() => {
                onChange(suggestion);
                runValidation(suggestion);
              }}
              className="underline text-[#0B3A8C] font-bold cursor-pointer"
            >
              Use {suggestion}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
