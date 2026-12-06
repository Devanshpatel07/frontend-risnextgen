'use client';

import React from 'react';
import Link from 'next/link';
import {
  Target,
  Compass,
  Cpu,
  CheckCircle2,
  Globe,
  Laptop,
  Video,
  ArrowRight,
  PhoneCall,
  Briefcase
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionHeading } from '@/components/SectionHeading';
import { CTAButton } from '@/components/CTAButton';
import { StatsCounter } from '@/components/StatsCounter';
import { useModals } from '@/context/ModalContext';
import { VERIFIED_HIRING_PARTNERS } from '@/utils/brandData';

export default function AboutPage() {
  const { openEnroll, openCounselor } = useModals();

  return (
    <PublicLayout>
      <div className="overflow-hidden">
        <section className="pt-12 pb-24 bg-gradient-to-b from-[#EAF5FF]/80 via-white to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B6B82] mb-6">
              <Link href="/" className="hover:text-[#0B3A8C]">Home</Link>
              <span>/</span>
              <span className="text-[#00A8F0]">About Us</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF5FF] border border-[#00A8F0]/30 text-[#0B3A8C] text-xs font-semibold uppercase mb-5">
                  <span className="w-1.5 h-1.5 rounded-xs bg-[#00A8F0]" />
                  <span>100% Remote-First Startup</span>
                </div>

                <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#0A1A33] leading-tight mb-6">
                  Bridging Academia &amp; Industry Through{' '}
                  <span className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] bg-clip-text text-transparent">
                    Online Engineering
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-[#5B6B82] leading-relaxed mb-8 max-w-2xl">
                  RIS NextGen operates on a 100% remote-first business model. We have zero physical offices or offline walk-in centers—every live cohort, mentorship review, LMS resource, and career advisory session is conducted online.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 text-sm font-semibold text-[#0A1A33]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Our Location: Remote / Online</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Work Model: 100% Remote</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Training Mode: Online</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Live Masterclasses: 6:00 PM IST</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <CTAButton href="/courses" size="lg" icon={ArrowRight}>
                    Explore Courses
                  </CTAButton>
                  <CTAButton
                    variant="outline"
                    size="lg"
                    icon={PhoneCall}
                    iconPosition="left"
                    onClick={openCounselor}
                  >
                    Talk to Admissions
                  </CTAButton>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-white rounded-3xl p-4 shadow-xl border border-[#D8E8F8]">
                  <img
                    src="https://images.unsplash.com/photo-1587614382346-4ec70e388b28?auto=format&fit=crop&w=900&q=80"
                    alt="Remote developer collaborating online via laptop"
                    className="w-full h-80 object-cover rounded-2xl"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <StatsCounter />

        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="FOUNDATION & PURPOSE"
              title="The Vision Propelling"
              gradientWord="RIS NextGen"
              subtitle="Delivering practical, production-driven online cohorts accessible without geographic barriers."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="rounded-3xl p-8 bg-[#F8FBFE] border border-[#D8E8F8]">
                <div className="w-12 h-12 rounded-2xl bg-[#0B3A8C] text-white flex items-center justify-center mb-5">
                  <Target className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-2xl text-[#0A1A33] mb-2">Our Mission</h3>
                <p className="text-sm text-[#5B6B82] leading-relaxed">
                  Democratize enterprise software, AI, and cybersecurity training online by connecting learners directly with active engineering practitioners.
                </p>
              </div>
              <div className="rounded-3xl p-8 bg-[#F8FBFE] border border-[#D8E8F8]">
                <div className="w-12 h-12 rounded-2xl bg-[#1565C0] text-white flex items-center justify-center mb-5">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-2xl text-[#0A1A33] mb-2">Our Vision</h3>
                <p className="text-sm text-[#5B6B82] leading-relaxed">
                  Build an outcome-focused, remote-first LMS ecosystem preparing professionals for high-growth roles globally.
                </p>
              </div>
              <div className="rounded-3xl p-8 bg-[#F8FBFE] border border-[#D8E8F8]">
                <div className="w-12 h-12 rounded-2xl bg-[#00A8F0] text-white flex items-center justify-center mb-5">
                  <Cpu className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-bold text-2xl text-[#0A1A33] mb-2">Our Pedagogy</h3>
                <p className="text-sm text-[#5B6B82] leading-relaxed">
                  Hands-on coding labs, LMS quizzes, real assignments, and 1-on-1 capstone defenses rather than static theory.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 bg-[#F8FBFE] border-y border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="REMOTE-FIRST OPERATIONS"
              title="100% Online"
              gradientWord="Learning Model"
              subtitle="Our Location: Remote / Online • Work Model: 100% Remote • Training Mode: Online"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-3xl p-7 border border-[#D8E8F8]">
                <Globe className="w-8 h-8 text-[#00A8F0] mb-3" />
                <h4 className="font-heading font-bold text-xl text-[#0A1A33] mb-2">
                  Our Location: Remote / Online
                </h4>
                <p className="text-sm text-[#5B6B82]">
                  No physical offices or walk-in training branches. Join seamlessly from anywhere in India or abroad.
                </p>
              </div>
              <div className="bg-white rounded-3xl p-7 border border-[#D8E8F8]">
                <Laptop className="w-8 h-8 text-[#0B3A8C] mb-3" />
                <h4 className="font-heading font-bold text-xl text-[#0A1A33] mb-2">
                  Work Model: 100% Remote
                </h4>
                <p className="text-sm text-[#5B6B82]">
                  Distributed mentors, academic advisors, and engineering leadership operate remotely.
                </p>
              </div>
              <div className="bg-white rounded-3xl p-7 border border-[#D8E8F8]">
                <Video className="w-8 h-8 text-[#28AEB7] mb-3" />
                <h4 className="font-heading font-bold text-xl text-[#0A1A33] mb-2">
                  Training Mode: Online
                </h4>
                <p className="text-sm text-[#5B6B82]">
                  Daily 6:00 PM IST live interactive classes paired with 24/7 LMS recordings and notes.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-16 bg-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5B6B82] mb-6">
              Verified Hiring Partners
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-12">
              {VERIFIED_HIRING_PARTNERS.map((p) => (
                <div key={p.name} className="p-5 rounded-2xl bg-[#F8FBFE] border border-[#D8E8F8] flex items-center justify-center gap-2 font-heading font-bold text-lg text-[#0A1A33]">
                  <Briefcase className="w-4 h-4 text-[#00A8F0]" />
                  <span>{p.name}</span>
                </div>
              ))}
            </div>
            <CTAButton variant="gradient" size="lg" onClick={() => openEnroll(null)}>
              Enroll in an Online Cohort
            </CTAButton>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
