'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Globe } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionHeading } from '@/components/SectionHeading';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';
import { useModals } from '@/context/ModalContext';
import { Mentor } from '@/types/lms';

export default function MentorsPage() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loading, setLoading] = useState(true);
  const { openEnroll } = useModals();

  useEffect(() => {
    ApiService.getMentors()
      .then((res) => setMentors(res.items || []))
      .catch(() => setMentors([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <PublicLayout>
      <section className="py-16 md:py-24 bg-gradient-to-b from-[#EAF5FF]/70 via-white to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B6B82] mb-6">
            <Link href="/" className="hover:text-[#0B3A8C]">Home</Link>
            <span>/</span>
            <span className="text-[#00A8F0]">Mentors</span>
          </div>

          <SectionHeading
            badge="15+ VERIFIED INDUSTRY EXPERTS"
            title="Meet Our Engineering"
            gradientWord="Mentors & Faculty"
            subtitle="All RIS NextGen mentors work 100% remotely from top technology companies to lead live sessions at 6:00 PM IST and review student capstones."
          />

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 rounded-3xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {mentors.map((mentor) => (
                <div
                  key={mentor._id}
                  className="bg-white rounded-3xl border border-[#D8E8F8] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#00A8F0] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-64 bg-slate-100">
                      <img
                        src={
                          mentor.avatarUrl ||
                          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
                        }
                        alt={mentor.fullName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0A1A33]/85 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 px-3 py-1 rounded-lg bg-white/95 text-[#0B3A8C] text-xs font-bold">
                        {mentor.pedigree}
                      </span>
                    </div>

                    <div className="p-6">
                      <h3 className="font-heading font-bold text-2xl text-[#0A1A33]">
                        {mentor.fullName}
                      </h3>
                      <p className="text-xs font-semibold text-[#00A8F0] mt-0.5">
                        {mentor.roleTitle}
                      </p>
                      {mentor.education && (
                        <p className="text-xs text-[#5B6B82] mt-1.5 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-[#E39D2D]" />
                          <span>{mentor.education}</span>
                        </p>
                      )}
                      <p className="text-sm text-[#5B6B82] mt-3 leading-relaxed">{mentor.bio}</p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 pt-3 border-t border-[#E1ECF8] flex flex-wrap gap-1.5">
                    {mentor.skills.map((s) => (
                      <span
                        key={s}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#EAF5FF] text-[#0B3A8C]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-16 bg-[#07152A] text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#00A8F0] uppercase mb-2">
                <Globe className="w-4 h-4" />
                <span>Work Model: 100% Remote &bull; Training Mode: Online</span>
              </div>
              <h3 className="font-heading font-bold text-2xl sm:text-3xl">
                Learn Live With Our Mentors at 6:00 PM IST
              </h3>
              <p className="text-sm text-blue-100/80 mt-1 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Includes live interactive sessions, LMS recordings, and assignment reviews.</span>
              </p>
            </div>
            <CTAButton variant="white" size="lg" onClick={() => openEnroll(null)}>
              Reserve Cohort Seat
            </CTAButton>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
