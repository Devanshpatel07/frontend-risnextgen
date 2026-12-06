import React from 'react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionHeading } from '@/components/SectionHeading';

export default function LegalPage() {
  return (
    <PublicLayout>
      <section className="py-16 bg-gradient-to-b from-[#EAF5FF]/60 via-white to-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <SectionHeading
            badge="PLATFORM GOVERNANCE & POLICIES"
            title="Terms, Privacy &"
            gradientWord="Student Policies"
            subtitle="Transparent remote-first education terms for RIS NextGen learners and platform administrators."
          />

          <div id="terms" className="p-7 rounded-3xl bg-white border border-[#D8E8F8] shadow-xs">
            <h2 className="font-heading font-bold text-2xl text-[#0A1A33] mb-3">
              Terms of Service &amp; LMS Usage
            </h2>
            <p className="text-sm text-[#5B6B82] leading-relaxed">
              RIS NextGen delivers 100% online live masterclasses, LMS course recordings, assignments, and evaluations exclusively for enrolled learners. Sharing account credentials or redistributing protected course materials without written permission violates intellectual property guidelines and may result in account suspension.
            </p>
          </div>

          <div id="privacy" className="p-7 rounded-3xl bg-white border border-[#D8E8F8] shadow-xs">
            <h2 className="font-heading font-bold text-2xl text-[#0A1A33] mb-3">
              Privacy Policy &amp; Security
            </h2>
            <p className="text-sm text-[#5B6B82] leading-relaxed">
              We store only essential educational, enrollment, progress, and support details in our MongoDB database using encrypted passwords, HTTP-only authentication cookies, and strict role-based backend authorization. Contact data is never sold to third parties.
            </p>
          </div>

          <div id="disclaimers" className="p-7 rounded-3xl bg-white border border-[#D8E8F8] shadow-xs">
            <h2 className="font-heading font-bold text-2xl text-[#0A1A33] mb-3">
              Disclaimers &amp; Remote Operations
            </h2>
            <p className="text-sm text-[#5B6B82] leading-relaxed">
              RIS NextGen operates completely remotely (Our Location: Remote / Online; Work Model: 100% Remote; Training Mode: Online) with no walk-in physical centers. Career referrals and mock interview drills support verified learners transparently without fabricated salary or placement guarantees.
            </p>
          </div>

          <div id="refund" className="p-7 rounded-3xl bg-white border border-[#D8E8F8] shadow-xs">
            <h2 className="font-heading font-bold text-2xl text-[#0A1A33] mb-3">
              7-Day Refund Policy
            </h2>
            <p className="text-sm text-[#5B6B82] leading-relaxed">
              Students may request a refund or batch transfer within 7 days of cohort commencement via Help &amp; Support inside the LMS or by writing to risnextgenpvtltd@gmail.com.
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
