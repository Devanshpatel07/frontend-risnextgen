'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Sparkles,
  PhoneCall,
  CheckCircle2,
  Users,
  Briefcase,
  Play,
  Calendar,
  Clock,
  Award,
  ShieldCheck,
  Video,
  Laptop,
  Code2,
  Quote
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CourseCard } from '@/courses/CourseCard';
import { SectionHeading } from '@/components/SectionHeading';
import { CTAButton } from '@/components/CTAButton';
import { StatsCounter } from '@/components/StatsCounter';
import { FaqAccordion } from '@/components/FaqAccordion';
import { LeadForm } from '@/components/LeadForm';
import { ApiService } from '@/services/api';
import { useModals } from '@/context/ModalContext';
import { Course, Mentor, PlatformSettings } from '@/types/lms';
import {
  REMOTE_OPPORTUNITIES,
  TRAINING_SCHEDULES,
  VERIFIED_HIRING_PARTNERS,
  VERIFIED_LEARNER_OUTCOMES
} from '@/utils/brandData';

export default function HomePage() {
  const { openEnroll, openCounselor } = useModals();
  const [featuredCourses, setFeaturedCourses] = useState<Course[]>([]);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiService.getPublicOverview()
      .then((res) => {
        setFeaturedCourses((res.featuredCourses || []).slice(0, 4));
        setMentors((res.mentors || []).slice(0, 3));
        setSettings(res.settings || null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Choose Your Specialization',
      description:
        'Select from Cybersecurity, AI/ML, Full Stack Cloud, or Database Architecture aligned with current enterprise hiring demand.'
    },
    {
      step: '02',
      title: 'Live Interactive Learning',
      description:
        'Join live online masterclasses at 6:00 PM IST and weekend labs led by 15+ verified Industry Experts.'
    },
    {
      step: '03',
      title: 'LMS Practice & Capstones',
      description:
        'Complete hands-on assignments, quizzes, HD recorded replays, and architecture capstones inside your Student LMS.'
    },
    {
      step: '04',
      title: 'Career Placement Pipeline',
      description:
        'Graduate with verifiable digital credentials and gain referrals to our verified Industry Hiring Partners.'
    }
  ];

  const whyChooseFeatures = [
    {
      icon: Video,
      title: 'Live Online Masterclasses (6:00 PM IST)',
      desc: 'Interactive audio, screen-share debugging, and real-time architectural discussions rather than passive pre-recorded playlists.'
    },
    {
      icon: Users,
      title: '15+ Verified Industry Mentors',
      desc: 'Learn directly from practicing Principal Architects, AI Engineers, and Directors who review your production code 1-on-1.'
    },
    {
      icon: Laptop,
      title: '24/7 Authenticated Student LMS',
      desc: 'Access structured syllabus modules, protected HD class recordings, downloadable PDFs, personal timestamps, notes, quizzes, and assignments.'
    },
    {
      icon: Code2,
      title: 'Production-Grade Capstones',
      desc: 'Build enterprise microservices, RAG pipelines, SIEM rule engines, and PostgreSQL/MongoDB systems ready for portfolio defense.'
    },
    {
      icon: Award,
      title: 'Verifiable Digital Certificates',
      desc: 'Every graduate earns a uniquely coded digital credential backed by public certificate verification links.'
    },
    {
      icon: Briefcase,
      title: '100% Remote-First Flexibility',
      desc: 'Our Location: Remote / Online | Work Model: 100% Remote | Training Mode: Online — accessible anywhere with zero relocation.'
    }
  ];

  return (
    <PublicLayout>
      <div className="overflow-hidden">
        {/* 1. HERO SECTION */}
        <section className="relative pt-10 pb-20 md:pt-16 md:pb-28 bg-gradient-to-b from-[#F4F8FD] via-white to-white border-b border-[#E2E8F0]">

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="lg:col-span-7 flex flex-col items-start"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#CDE3FB] shadow-xs text-xs font-bold text-[#0B3A8C] mb-6">
                  <span className="flex h-2 w-2 rounded-xs bg-[#00A8F0] animate-pulse" />
                  <span>100% Remote-First Online Learning Management Platform</span>
                </div>

                <h1 className="font-heading font-extrabold text-4xl sm:text-5xl lg:text-6xl text-[#0A1A33] tracking-tight leading-[1.08] mb-6">
                  Upgrade Your Skills.{' '}
                  <span className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] bg-clip-text text-transparent">
                    Build Your Next-Gen Career.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-[#5B6B82] leading-relaxed max-w-xl mb-8">
                  Master cybersecurity, generative AI, full stack cloud engineering, and data systems through live interactive online cohorts at 6:00 PM IST, 1-on-1 mentorship, and an integrated LMS workspace.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-10">
                  <CTAButton
                    href="/courses"
                    variant="gradient"
                    size="lg"
                    icon={ArrowRight}
                    iconPosition="right"
                  >
                    Explore Courses
                  </CTAButton>

                  <CTAButton
                    variant="outline"
                    size="lg"
                    icon={PhoneCall}
                    iconPosition="left"
                    onClick={openCounselor}
                  >
                    Talk to a Counsellor
                  </CTAButton>
                </div>

                <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-[#E1ECF8] text-xs font-semibold text-[#0A1A33]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00A8F0]" />
                    <span>100% Live Online Cohorts</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00A8F0]" />
                    <span>Direct Hiring Pipeline</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#00A8F0]" />
                    <span>Zero-Cost EMI Available</span>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="lg:col-span-5 relative"
              >
                <div className="relative mx-auto max-w-md lg:max-w-none">
                  <div className="relative rounded-3xl bg-white p-3 sm:p-4 shadow-2xl shadow-[#0B3A8C]/15 border border-[#D8E8F8] overflow-hidden">
                    <img
                      src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80"
                      alt="Remote online live cohort engineering session"
                      className="w-full h-80 sm:h-96 object-cover rounded-2xl"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A1A33]/80 via-transparent to-transparent rounded-3xl" />

                    <div className="absolute bottom-6 left-6 right-6 text-white flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-blue-200 block uppercase tracking-wider font-semibold">
                          Training Mode: Online
                        </span>
                        <h4 className="font-heading font-bold text-lg text-white">
                          Daily 6:00 PM IST Live Classes
                        </h4>
                      </div>
                      <Link
                        href="/learn"
                        aria-label="Open Student LMS Portal"
                        className="w-11 h-11 rounded-full bg-[#00A8F0] hover:bg-[#1565C0] flex items-center justify-center text-white shadow-lg transition-colors shrink-0"
                      >
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </Link>
                    </div>
                  </div>

                  <div className="hidden sm:flex absolute -top-5 -left-5 bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-[#D8E8F8] shadow-lg items-center gap-2.5 animate-float-slow z-10">
                    <div className="w-9 h-9 rounded-xl bg-[#EAF5FF] flex items-center justify-center">
                      <Users className="w-4 h-4 text-[#00A8F0]" />
                    </div>
                    <div>
                      <span className="font-heading font-bold text-base text-[#0A1A33] block leading-none">
                        500+
                      </span>
                      <span className="text-[11px] font-semibold text-[#5B6B82]">Active Learners</span>
                    </div>
                  </div>

                  <div className="hidden sm:flex absolute -top-4 -right-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-[#D8E8F8] shadow-lg items-center gap-2.5 animate-float-reverse z-10">
                    <div className="w-9 h-9 rounded-xl bg-[#EAF5FF] flex items-center justify-center">
                      <Award className="w-4 h-4 text-[#0B3A8C]" />
                    </div>
                    <div>
                      <span className="font-heading font-bold text-base text-[#0A1A33] block leading-none">
                        15+
                      </span>
                      <span className="text-[11px] font-semibold text-[#5B6B82]">
                        Industry Experts
                      </span>
                    </div>
                  </div>

                  <div className="hidden sm:flex absolute -bottom-5 -right-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-[#D8E8F8] shadow-lg items-center gap-2.5 animate-float-slow z-10">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-heading font-bold text-base text-[#0A1A33] block leading-none">
                        100% Remote
                      </span>
                      <span className="text-[11px] font-semibold text-[#5B6B82]">
                        Verified Partners
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 2. STATS COUNTER */}
        <StatsCounter stats={settings?.verifiedStats} />

        {/* 3. FEATURED COURSES */}
        <section className="py-20 md:py-24 bg-[#F8FBFE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="FLAGSHIP ONLINE COHORTS"
              title="Explore Our Featured"
              gradientWord="Specialization Programs"
              subtitle="Live instructor-led cohorts starting with Cybersecurity and AI/ML, supported by interactive LMS recordings, assignments, and quizzes."
            />

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-96 rounded-2xl bg-white border border-[#D8E8F8] animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {featuredCourses.map((course) => (
                  <CourseCard
                    key={course._id}
                    course={course}
                    showPrice={false}
                    onEnroll={(c) => openEnroll(c)}
                  />
                ))}
              </div>
            )}

            <div className="mt-12 text-center">
              <CTAButton
                href="/courses"
                variant="outline"
                size="lg"
                icon={ArrowRight}
                iconPosition="right"
              >
                Explore All 10+ Courses &amp; Pricing
              </CTAButton>
            </div>
          </div>
        </section>

        {/* 4. WHY CHOOSE RIS NEXTGEN */}
        <section className="py-20 md:py-24 bg-white border-y border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="THE RIS NEXTGEN ADVANTAGE"
              title="Why Leading Learners Choose"
              gradientWord="RIS NextGen"
              subtitle="Engineered as a complete remote-first educational ecosystem combining live interactive instruction with production LMS tracking."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {whyChooseFeatures.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-7 rounded-2xl bg-[#F8FBFE] border border-[#D8E8F8] hover:bg-white hover:border-[#00A8F0] hover:shadow-lg transition-all group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#EAF5FF] text-[#0B3A8C] group-hover:bg-[#0B3A8C] group-hover:text-white flex items-center justify-center mb-4 transition-colors">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-heading font-bold text-xl text-[#0A1A33] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#5B6B82] leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. TRAINING SCHEDULES */}
        <section id="schedule" className="py-20 md:py-24 bg-[#F8FBFE]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="ONLINE TRAINING SCHEDULE"
              title="Flexible Learning Slots for"
              gradientWord="Professionals & Students"
              subtitle="Our Location: Remote / Online • Work Model: 100% Remote • Training Mode: Online"
            />

            <div className="max-w-4xl mx-auto mb-10 p-6 rounded-3xl bg-gradient-to-r from-[#0B3A8C] to-[#1565C0] text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center shrink-0 border border-white/20">
                  <Video className="w-7 h-7 text-[#00A8F0]" />
                </div>
                <div>
                  <span className="text-xs uppercase tracking-wider text-cyan-200 font-bold block">
                    Official Live-Session Timing
                  </span>
                  <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
                    6:00 PM IST Sharp
                  </h3>
                  <p className="text-xs text-blue-100 mt-0.5">
                    Live coding interaction, mentor reviews, and automatic LMS recording uploads.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={openCounselor}
                className="px-5 py-2.5 rounded-xl bg-white text-[#0B3A8C] text-xs font-bold hover:bg-[#EAF5FF] transition-all shrink-0 cursor-pointer shadow-md"
              >
                Verify Your Timezone
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <div className="rounded-3xl p-8 border-2 border-[#D8E8F8] bg-white hover:border-[#00A8F0] transition-all flex flex-col justify-between shadow-sm">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAF5FF] text-[#0B3A8C] text-xs font-bold uppercase tracking-wider mb-4">
                    <Clock className="w-3.5 h-3.5 text-[#00A8F0]" />
                    <span>Monday to Friday</span>
                  </div>
                  <h3 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33] mb-2">
                    {TRAINING_SCHEDULES.weekday.title}
                  </h3>
                  <div className="p-3 rounded-xl bg-[#F8FBFE] border border-[#D8E8F8] text-sm font-bold text-[#0B3A8C] mb-4">
                    {TRAINING_SCHEDULES.weekday.timings}
                  </div>
                  <p className="text-sm text-[#5B6B82] leading-relaxed mb-6">
                    {TRAINING_SCHEDULES.weekday.description}
                  </p>
                  <div className="space-y-3 mb-6">
                    {TRAINING_SCHEDULES.weekday.highlights.map((item) => (
                      <div key={item} className="flex items-center gap-2.5 text-xs font-semibold text-[#0A1A33]">
                        <CheckCircle2 className="w-4 h-4 text-[#00A8F0] shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <CTAButton variant="gradient" size="md" fullWidth onClick={() => openEnroll(null)}>
                  Reserve Your Cohort Seat
                </CTAButton>
              </div>

              <div className="rounded-3xl p-8 border-2 border-[#D8E8F8] bg-white hover:border-[#00A8F0] transition-all flex flex-col justify-between shadow-sm">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-4">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Saturday &amp; Sunday</span>
                  </div>
                  <h3 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33] mb-2">
                    {TRAINING_SCHEDULES.weekend.title}
                  </h3>
                  <div className="p-3 rounded-xl bg-[#F8FBFE] border border-[#D8E8F8] text-sm font-bold text-emerald-700 mb-4">
                    {TRAINING_SCHEDULES.weekend.timings}
                  </div>
                  <p className="text-sm text-[#5B6B82] leading-relaxed mb-6">
                    {TRAINING_SCHEDULES.weekend.description}
                  </p>
                  <div className="space-y-3 mb-6">
                    {TRAINING_SCHEDULES.weekend.highlights.map((item) => (
                      <div key={item} className="flex items-center gap-2.5 text-xs font-semibold text-[#0A1A33]">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <CTAButton variant="outline" size="md" fullWidth onClick={() => openEnroll(null)}>
                  Reserve Your Cohort Seat
                </CTAButton>
              </div>
            </div>
          </div>
        </section>

        {/* 6. 4-STEP LEARNING PROCESS */}
        <section id="how-it-works" className="py-20 md:py-24 bg-white border-t border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="LEARNING PROCESS"
              title="Your 4-Step Journey to"
              gradientWord="Career Transformation"
              subtitle="A clear, structured methodology from onboarding to production mastery and placement interviews."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {howItWorksSteps.map((step) => (
                <div
                  key={step.step}
                  className="bg-[#F8FBFE] rounded-2xl p-6 sm:p-7 border border-[#D8E8F8] hover:bg-white hover:border-[#00A8F0] hover:shadow-lg transition-all group"
                >
                  <div className="font-heading font-extrabold text-4xl text-[#0B3A8C]/25 group-hover:text-[#00A8F0] transition-colors mb-3">
                    {step.step}
                  </div>
                  <h3 className="font-heading font-bold text-xl text-[#0A1A33] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#5B6B82] leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. INDUSTRY EXPERT MENTORS */}
        {mentors.length > 0 && (
          <section className="py-20 md:py-24 bg-[#F8FBFE] border-t border-[#E1ECF8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <SectionHeading
                badge="15+ INDUSTRY EXPERTS"
                title="Learn Directly From"
                gradientWord="Engineering Leaders"
                subtitle="Practitioners from top engineering teams leading online cohorts and 1-on-1 capstone evaluations."
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {mentors.map((mentor) => (
                  <div
                    key={mentor._id}
                    className="bg-white rounded-3xl border border-[#D8E8F8] overflow-hidden hover:border-[#00A8F0] hover:shadow-xl transition-all group"
                  >
                    <div className="relative h-60 bg-slate-100 overflow-hidden">
                      <img
                        src={
                          mentor.avatarUrl ||
                          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
                        }
                        alt={mentor.fullName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A1A33]/80 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 px-3 py-1 rounded-lg bg-white/95 text-[#0B3A8C] text-xs font-bold">
                        {mentor.pedigree}
                      </span>
                    </div>
                    <div className="p-6">
                      <h3 className="font-heading font-bold text-xl text-[#0A1A33]">
                        {mentor.fullName}
                      </h3>
                      <p className="text-xs font-semibold text-[#00A8F0] mt-0.5">
                        {mentor.roleTitle}
                      </p>
                      <p className="text-sm text-[#5B6B82] mt-3 line-clamp-3 leading-relaxed">
                        {mentor.bio}
                      </p>
                      <div className="mt-4 pt-4 border-t border-[#E1ECF8] flex flex-wrap gap-1.5">
                        {mentor.skills.slice(0, 3).map((s) => (
                          <span
                            key={s}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#EAF5FF] text-[#0B3A8C]"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 text-center">
                <CTAButton href="/mentors" variant="outline" size="md" icon={ArrowRight}>
                  Meet All Industry Mentors
                </CTAButton>
              </div>
            </div>
          </section>
        )}

        {/* 8. CAREER OPPORTUNITIES PREVIEW */}
        <section className="py-20 md:py-24 bg-white border-t border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="100% REMOTE TEACHING & ADVISORY ROLES"
              title="Partner With Us:"
              gradientWord="Remote Career Opportunities"
              subtitle="Experienced engineers, tutors, and career coaches can mentor online cohorts across three remote roles."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {REMOTE_OPPORTUNITIES.map((opp) => (
                <div
                  key={opp.id}
                  className="rounded-3xl p-6 bg-[#F8FBFE] border border-[#D8E8F8] hover:bg-white hover:border-[#00A8F0] transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#EAF5FF] text-[#0B3A8C] mb-3">
                      {opp.badge}
                    </span>
                    <h3 className="font-heading font-bold text-2xl text-[#0A1A33] mb-2">
                      {opp.title}
                    </h3>
                    <p className="text-sm text-[#5B6B82] mb-4">{opp.overview}</p>
                    <p className="text-xs font-semibold text-[#0B3A8C] mb-5">{opp.timings}</p>
                  </div>
                  <Link
                    href="/careers"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1565C0] hover:text-[#0B3A8C]"
                  >
                    <span>Apply Online as {opp.title}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 9. LEARNER OUTCOMES & VERIFIED HIRING PARTNERS */}
        <section className="py-20 md:py-24 bg-[#F8FBFE] border-t border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="LEARNER OUTCOMES & HIRING"
              title="Verified Cohort Experiences &"
              gradientWord="Hiring Partners"
              subtitle="Authentic stories from our online cohorts alongside our verified industry partner organizations."
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-14">
              {VERIFIED_LEARNER_OUTCOMES.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl p-6 border border-[#D8E8F8] shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#EAF5FF] text-[#0B3A8C]">
                        {item.highlight}
                      </span>
                      <Quote className="w-5 h-5 text-[#00A8F0]/40" />
                    </div>
                    <p className="text-sm text-[#0A1A33] italic leading-relaxed mb-5">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#E1ECF8]">
                    <div className="font-heading font-bold text-lg text-[#0A1A33]">{item.name}</div>
                    <div className="text-xs font-semibold text-[#1565C0]">{item.role}</div>
                    <div className="text-[11px] text-[#5B6B82] mt-0.5 line-clamp-1">
                      {item.course}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {(settings?.hiringPartners || VERIFIED_HIRING_PARTNERS).map((partner) => (
                <div
                  key={partner.name}
                  className="rounded-3xl border-2 border-[#D8E8F8] bg-white hover:border-[#00A8F0] hover:shadow-lg p-7 flex flex-col items-center text-center transition-all"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EAF5FF] text-[#0B3A8C] flex items-center justify-center mb-3">
                    <Briefcase className="w-6 h-6 text-[#00A8F0]" />
                  </div>
                  <h4 className="font-heading font-extrabold text-xl text-[#0A1A33]">
                    {partner.name}
                  </h4>
                  <p className="text-xs text-[#5B6B82] mt-1">{partner.industry}</p>
                  <span className="mt-3 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {partner.tier}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. FAQS */}
        <section id="faq" className="py-20 md:py-24 bg-white border-t border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="FREQUENTLY ASKED QUESTIONS"
              title="Clear Answers About"
              gradientWord="Courses & LMS"
              subtitle="Everything about online cohorts, live timings, LMS recordings, mentorship, certificates, and EMI financing."
            />
            <FaqAccordion />
          </div>
        </section>

        {/* 11. CONTACT & LEAD FORM CTA */}
        <section className="relative py-20 md:py-24 bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] text-white overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-bold text-white mb-5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00A8F0]" />
                  <span>100% Online Live Cohorts &bull; 6:00 PM IST</span>
                </div>
                <h2 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl text-white leading-tight mb-5">
                  Ready to Start Your Journey with RIS NextGen?
                </h2>
                <p className="text-base sm:text-lg text-blue-100/90 leading-relaxed max-w-xl mb-7">
                  Speak with our remote academic counsellors or reserve your cohort seat to gain immediate access to your Student LMS dashboard.
                </p>

                <div className="space-y-3 text-sm text-blue-100 mb-8">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                    <span>Our Location: Remote / Online &bull; Work Model: 100% Remote</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
                    <span>Authorized LMS portal with resume-capable HD session recordings</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <CTAButton
                    variant="white"
                    size="lg"
                    onClick={() => openEnroll(null)}
                    icon={ArrowRight}
                  >
                    Reserve Cohort Seat
                  </CTAButton>
                  <CTAButton
                    variant="outline"
                    size="lg"
                    href="/contact"
                    className="border-white text-white bg-transparent hover:bg-white hover:text-[#0B3A8C]"
                  >
                    Contact Admissions Desk
                  </CTAButton>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 sm:p-8 border border-white/20 shadow-2xl">
                  <h3 className="font-heading font-bold text-2xl text-white mb-1">
                    Request Free Counselling
                  </h3>
                  <p className="text-xs text-blue-100/80 mb-5">
                    Submit your details and our remote academic team will connect with you promptly.
                  </p>
                  <LeadForm variant="dark" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
