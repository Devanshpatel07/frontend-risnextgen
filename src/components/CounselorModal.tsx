'use client';

import React from 'react';
import { X, PhoneCall } from 'lucide-react';
import { LeadForm } from './LeadForm';

interface CounselorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CounselorModal({ isOpen, onClose }: CounselorModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1A33]/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#D8E8F8] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] p-6 text-white relative">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close counselling dialog"
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/20 mb-2">
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Free 1-on-1 Virtual Guidance</span>
          </div>
          <h3 className="font-heading font-bold text-2xl">Talk to an Academic Counsellor</h3>
          <p className="text-xs text-blue-100/85 mt-1">
            Get a personalized learning roadmap &amp; cohort consultation from our 100% remote desk.
          </p>
        </div>

        <div className="p-6">
          <LeadForm variant="light" />
        </div>
      </div>
    </div>
  );
}
