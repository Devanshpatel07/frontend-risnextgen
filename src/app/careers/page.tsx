'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ArrowRight,
  Send,
  Upload,
  User,
  Mail,
  Phone,
  FileText,
  Clock,
  ShieldCheck,
  ChevronRight,
  DollarSign,
  Laptop,
  Globe
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionHeading } from '@/components/SectionHeading';
import { CTAButton } from '@/components/CTAButton';
import { CountryPhoneInput } from '@/components/CountryPhoneInput';
import { VerifiedEmailInput } from '@/components/VerifiedEmailInput';
import { ApiService } from '@/services/api';
import { submitWeb3Forms } from '@/utils/web3forms';
import { REMOTE_OPPORTUNITIES } from '@/utils/brandData';

export default function CareersPage() {
  const [selectedOpportunity, setSelectedOpportunity] = useState(REMOTE_OPPORTUNITIES[0].id);
  const [formData, setFormData] = useState({
    opportunity: REMOTE_OPPORTUNITIES[0].title,
    fullName: '',
    email: '',
    phone: '',
    expertise: 'Cybersecurity & Cloud Defense',
    experience: '3 - 5 Years',
    linkedin: '',
    resumeName: '',
    introduction: ''
  });
  const [loading, setLoading] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [recentApps, setRecentApps] = useState<any[]>([]);
  const formRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    ApiService.getCareerApplications()
      .then((res) => setRecentApps(res.items || []))
      .catch(() => {});
  }, []);

  const handleSelectRole = (id: string, title: string) => {
    setSelectedOpportunity(id);
    setFormData((prev) => ({ ...prev, opportunity: title }));
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!formData.resumeName) {
      setErrorMsg('Please attach your resume (PDF/DOCX).');
      return;
    }
    setLoading(true);
    try {
      const res = await ApiService.submitCareerApplication(formData);
      await submitWeb3Forms({
        name: formData.fullName,
        email: formData.email,
        subject: `[Career Application ${res.applicationId || ''}] ${formData.fullName} — ${formData.opportunity}`,
        formType: 'Remote Mentor / Faculty Application',
        message: formData.introduction || `Applied for ${formData.opportunity}`,
        extraFields: {
          application_id: res.applicationId,
          phone: formData.phone,
          role: formData.opportunity,
          expertise: formData.expertise,
          experience: formData.experience,
          linkedin: formData.linkedin,
          resume: formData.resumeName
        }
      });
      setSubmittedId(res.applicationId);
      const latest = await ApiService.getCareerApplications();
      setRecentApps(latest.items || []);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not submit application.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="overflow-hidden">
        <section className="pt-12 pb-16 bg-gradient-to-b from-[#EAF5FF]/80 via-white to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B6B82] mb-6">
              <Link href="/" className="hover:text-[#0B3A8C]">Home</Link>
              <span>/</span>
              <span className="text-[#00A8F0]">Career Opportunities</span>
            </div>

            <div className="max-w-3xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF5FF] border border-[#00A8F0]/30 text-[#0B3A8C] text-xs font-semibold uppercase mb-5">
                <span>100% Remote Faculty &amp; Mentorship</span>
              </div>

              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl text-[#0A1A33] leading-tight mb-5">
                Remote Opportunities for{' '}
                <span className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] bg-clip-text text-transparent">
                  Tutors, Mentors &amp; Advisors
                </span>
              </h1>
              <p className="text-base text-[#5B6B82] mb-7">
                Partner with RIS NextGen completely online. Conduct live sessions at 6:00 PM IST, evaluate capstones remotely, or guide learners through tech interviews.
              </p>
            </div>
          </div>
        </section>

        <section className="py-16 bg-[#F8FBFE] border-t border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="REMOTE OPPORTUNITIES"
              title="Three Dedicated"
              gradientWord="Remote Roles"
              subtitle="Our Location: Remote / Online • Work Model: 100% Remote • Training Mode: Online"
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {REMOTE_OPPORTUNITIES.map((opp) => {
                const isSelected = selectedOpportunity === opp.id;
                return (
                  <div
                    key={opp.id}
                    className={`rounded-3xl p-7 flex flex-col justify-between transition-all border ${
                      isSelected
                        ? 'bg-white border-[#00A8F0] shadow-xl ring-2 ring-[#00A8F0]/30'
                        : 'bg-white border-[#D8E8F8] hover:border-[#1565C0]'
                    }`}
                  >
                    <div>
                      <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold bg-[#EAF5FF] text-[#0B3A8C] mb-4">
                        {opp.badge}
                      </span>
                      <h3 className="font-heading font-bold text-2xl text-[#0A1A33] mb-2">
                        {opp.title}
                      </h3>
                      <p className="text-xs font-semibold text-[#00A8F0] mb-3">{opp.tagline}</p>
                      <p className="text-sm text-[#5B6B82] mb-5 leading-relaxed">{opp.overview}</p>

                      <div className="space-y-2 p-4 rounded-2xl bg-[#F8FBFE] border border-[#E1ECF8] text-xs mb-6">
                        <div className="flex items-center gap-2 text-[#0A1A33]">
                          <Globe className="w-4 h-4 text-[#00A8F0] shrink-0" />
                          <span>100% Remote / Online</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#5B6B82]">
                          <Clock className="w-4 h-4 text-[#00A8F0] shrink-0" />
                          <span>{opp.timings}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#5B6B82]">
                          <Laptop className="w-4 h-4 text-[#00A8F0] shrink-0" />
                          <span>{opp.commitment}</span>
                        </div>
                        <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                          <DollarSign className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{opp.remuneration}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectRole(opp.id, opp.title)}
                      className={`w-full py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-[#0B3A8C] text-white'
                          : 'bg-[#EAF5FF] text-[#0B3A8C] hover:bg-[#d4ebfc]'
                      }`}
                    >
                      <span>{isSelected ? 'Selected Role' : `Apply as ${opp.title}`}</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section ref={formRef} className="py-16 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="ONLINE APPLICATION"
              title="Submit Your"
              gradientWord="Remote Application"
              subtitle="Stored directly in MongoDB for review by our Academic Leadership."
            />

            <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#D8E8F8] shadow-xl">
              {submittedId ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-3" />
                  <h3 className="font-heading font-bold text-3xl text-[#0A1A33] mb-2">
                    Application Submitted
                  </h3>
                  <p className="text-sm text-[#5B6B82] mb-5">
                    Application Code: <strong className="font-mono text-[#0B3A8C]">{submittedId}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="px-6 py-2.5 rounded-xl bg-[#EAF5FF] text-[#0B3A8C] text-xs font-bold cursor-pointer"
                  >
                    Submit Another Application
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {REMOTE_OPPORTUNITIES.map((opp) => (
                      <button
                        key={opp.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, opportunity: opp.title })}
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer ${
                          formData.opportunity === opp.title
                            ? 'bg-[#0B3A8C] text-white border-[#0B3A8C]'
                            : 'bg-[#F8FBFE] text-[#5B6B82] border-[#D8E8F8]'
                        }`}
                      >
                        <div className="font-heading font-bold text-lg">{opp.title}</div>
                        <div className="text-[11px] opacity-85">{opp.badge}</div>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                      <User className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        placeholder="Full Name *"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm border border-[#D8E8F8]"
                      />
                    </div>
                    <div>
                      <VerifiedEmailInput
                        required
                        placeholder="Google / Active Email *"
                        value={formData.email}
                        onChange={(email) => setFormData({ ...formData, email })}
                        className="w-full px-4 py-3 rounded-xl text-sm border border-[#D8E8F8]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <CountryPhoneInput
                        required
                        value={formData.phone}
                        onChange={(phone) => setFormData({ ...formData, phone })}
                      />
                    </div>
                    <input
                      type="url"
                      required
                      placeholder="LinkedIn URL * (https://linkedin.com/in/...)"
                      value={formData.linkedin}
                      onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-[#D8E8F8]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <select
                      value={formData.expertise}
                      onChange={(e) => setFormData({ ...formData, expertise: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-[#D8E8F8] bg-white"
                    >
                      <option value="Cybersecurity & Cloud Defense">Cybersecurity &amp; Cloud Defense</option>
                      <option value="Artificial Intelligence & Machine Learning">AI &amp; Machine Learning</option>
                      <option value="Full Stack Cloud Native Engineering">Full Stack Cloud Engineering</option>
                      <option value="Database Architecture (SQL, Oracle, Postgres, Mongo)">Database Architecture</option>
                      <option value="Technical Career Coaching & Hiring">Career Coaching &amp; Hiring</option>
                    </select>
                    <select
                      value={formData.experience}
                      onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl text-sm border border-[#D8E8F8] bg-white"
                    >
                      <option value="3 - 5 Years">3 - 5 Years</option>
                      <option value="5 - 8 Years">5 - 8 Years</option>
                      <option value="8 - 12 Years">8 - 12 Years</option>
                      <option value="12+ Years">12+ Years</option>
                    </select>
                  </div>

                  <div className="relative border-2 border-dashed border-[#D8E8F8] rounded-2xl p-6 text-center bg-[#F8FBFE]">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) setFormData((prev) => ({ ...prev, resumeName: file.name }));
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <Upload className="w-7 h-7 text-[#00A8F0] mx-auto mb-2" />
                    {formData.resumeName ? (
                      <div className="flex items-center justify-center gap-2 text-sm font-bold text-[#0B3A8C]">
                        <FileText className="w-4 h-4" />
                        <span>{formData.resumeName}</span>
                      </div>
                    ) : (
                      <p className="text-sm font-semibold text-[#0A1A33]">
                        Click or drop Resume (PDF / DOCX)
                      </p>
                    )}
                  </div>

                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your production experience and remote teaching/mentoring philosophy..."
                    value={formData.introduction}
                    onChange={(e) => setFormData({ ...formData, introduction: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl text-sm border border-[#D8E8F8]"
                  />

                  <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={loading} icon={Send}>
                    {loading ? 'Submitting Application...' : `Submit Application for ${formData.opportunity}`}
                  </CTAButton>
                </form>
              )}
            </div>

            {recentApps.length > 0 && (
              <div className="mt-10 p-6 rounded-3xl bg-[#F8FBFE] border border-[#D8E8F8]">
                <div className="flex items-center gap-2 mb-4">
                  <ShieldCheck className="w-5 h-5 text-[#00A8F0]" />
                  <h4 className="font-heading font-bold text-lg text-[#0A1A33]">
                    Recent Verified Candidate Submissions ({recentApps.length})
                  </h4>
                </div>
                <div className="space-y-3">
                  {recentApps.slice(0, 4).map((app) => (
                    <div key={app._id} className="p-4 rounded-2xl bg-white border border-[#D8E8F8] flex flex-wrap justify-between gap-2 text-xs">
                      <div>
                        <span className="font-mono font-bold text-[#0B3A8C] mr-2">{app.applicationCode}</span>
                        <span className="font-bold text-[#0A1A33]">{app.fullName}</span>
                        <span className="text-[#5B6B82]"> &bull; {app.opportunity} &bull; {app.expertise}</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 font-bold">
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
