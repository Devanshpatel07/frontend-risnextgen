import React from 'react';
import Link from 'next/link';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionHeading } from '@/components/SectionHeading';
import { FaqAccordion } from '@/components/FaqAccordion';
import { CTAButton } from '@/components/CTAButton';

export default function FaqPage() {
  return (
    <PublicLayout>
      <section className="py-16 md:py-24 bg-gradient-to-b from-[#EAF5FF]/70 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B6B82] mb-6">
            <Link href="/" className="hover:text-[#0B3A8C]">Home</Link>
            <span>/</span>
            <span className="text-[#00A8F0]">FAQs</span>
          </div>

          <SectionHeading
            badge="HELP CENTER & FAQS"
            title="Frequently Asked"
            gradientWord="Questions"
            subtitle="Everything about our 100% remote online training, live 6:00 PM IST cohorts, LMS portal access, recordings, certificates, and EMI plans."
          />

          <FaqAccordion />

          <div className="mt-14 text-center">
            <CTAButton href="/contact" variant="gradient" size="lg">
              Still Have Questions? Contact Online Desk
            </CTAButton>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
