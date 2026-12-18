'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Mail,
  Phone,
  Globe,
  Laptop,
  Send,
  CheckCircle2,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { SectionHeading } from '@/components/SectionHeading';
import { CTAButton } from '@/components/CTAButton';
import { FaqAccordion } from '@/components/FaqAccordion';
import { CountryPhoneInput } from '@/components/CountryPhoneInput';
import { VerifiedEmailInput } from '@/components/VerifiedEmailInput';
import { ApiService } from '@/services/api';
import { submitWeb3Forms } from '@/utils/web3forms';
import { Course } from '@/types/lms';

export default function ContactPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    courseId: '',
    inquiryType: 'admission',
    experience: 'Fresher / Final Year Student',
    preferredChannel: 'WhatsApp',
    message: ''
  });
  const [ticketCode, setTicketCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    ApiService.getCourses({ limit: '20' })
      .then((res) => {
        const list = res.items || [];
        setCourses(list);
        if (list.length > 0) {
          setFormData((prev) => ({ ...prev, courseId: list[0]._id }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await ApiService.submitContact(formData);
      const selectedCourse = courses.find((c) => c._id === formData.courseId);
      await submitWeb3Forms({
        name: formData.fullName,
        email: formData.email,
        subject: `[Contact Inquiry ${res.ticketCode || ''}] ${formData.fullName} — ${formData.inquiryType}`,
        formType: 'Admissions Contact Inquiry',
        message: formData.message || 'Callback & syllabus inquiry requested.',
        extraFields: {
          ticket_code: res.ticketCode,
          phone: formData.phone,
          course: selectedCourse?.title || formData.courseId,
          inquiry_type: formData.inquiryType,
          preferred_channel: formData.preferredChannel,
          experience: formData.experience
        }
      });
      setTicketCode(res.ticketCode);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not submit inquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="overflow-hidden">
        <section className="pt-12 pb-20 bg-gradient-to-b from-[#EAF5FF]/80 via-white to-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5B6B82] mb-6">
              <Link href="/" className="hover:text-[#0B3A8C]">Home</Link>
              <span>/</span>
              <span className="text-[#00A8F0]">Contact Us</span>
            </div>

            <div className="max-w-3xl mx-auto text-center">
              <h1 className="font-heading font-extrabold text-4xl sm:text-5xl text-[#0A1A33] leading-tight mb-5">
                Online Admissions &amp;{' '}
                <span className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] bg-clip-text text-transparent">
                  Remote Support Desk
                </span>
              </h1>
              <p className="text-base text-[#5B6B82]">
                Our Location: Remote / Online &bull; Work Model: 100% Remote &bull; Training Mode: Online
              </p>
            </div>
          </div>
        </section>

        <section className="relative z-20 -mt-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-[#D8E8F8] shadow-md">
              <Phone className="w-7 h-7 text-[#0B3A8C] mb-3" />
              <h3 className="font-heading font-bold text-xl text-[#0A1A33]">Phone Helpline</h3>
              <p className="text-xs text-[#5B6B82] mb-2">Mon – Sat: 9 AM – 8 PM IST</p>
              <a href="tel:+919876543210" className="text-sm font-bold text-[#0B3A8C]">
                +91 98765 43210
              </a>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#D8E8F8] shadow-md">
              <Mail className="w-7 h-7 text-[#1565C0] mb-3" />
              <h3 className="font-heading font-bold text-xl text-[#0A1A33]">Email Support</h3>
              <p className="text-xs text-[#5B6B82] mb-2">Admissions &amp; Student Help</p>
              <a href="mailto:risnextgenpvtltd@gmail.com" className="text-sm font-bold text-[#0B3A8C] break-all">
                risnextgenpvtltd@gmail.com
              </a>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#D8E8F8] shadow-md">
              <Globe className="w-7 h-7 text-[#00A8F0] mb-3" />
              <h3 className="font-heading font-bold text-xl text-[#0A1A33]">Our Location</h3>
              <div className="text-sm font-extrabold text-[#0B3A8C]">Remote / Online</div>
              <p className="text-xs text-[#5B6B82] mt-1">Work Model: 100% Remote</p>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#D8E8F8] shadow-md">
              <Laptop className="w-7 h-7 text-[#28AEB7] mb-3" />
              <h3 className="font-heading font-bold text-xl text-[#0A1A33]">Training Mode</h3>
              <div className="text-sm font-extrabold text-[#0B3A8C]">Online (6:00 PM IST)</div>
              <p className="text-xs text-[#5B6B82] mt-1">Virtual live classes &amp; 24/7 LMS</p>
            </div>
          </div>
        </section>

        <section className="py-16 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-6">
              <h2 className="font-heading font-bold text-3xl text-[#0A1A33]">
                Reach Us Online Anytime
              </h2>
              <p className="text-sm text-[#5B6B82] leading-relaxed">
                We do not operate physical offices or walk-in centers. Every inquiry submitted here creates a live support ticket in our database and notifies our remote academic advisors via email.
              </p>
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat With Admissions on WhatsApp</span>
              </a>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-[#D8E8F8] shadow-xl">
              {ticketCode ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto mb-3" />
                  <h3 className="font-heading font-bold text-3xl text-[#0A1A33] mb-2">
                    Inquiry Logged Successfully
                  </h3>
                  <p className="text-sm text-[#5B6B82] mb-5">
                    Ticket Code: <strong className="font-mono text-[#0B3A8C]">{ticketCode}</strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setTicketCode(null)}
                    className="px-6 py-2.5 rounded-xl bg-[#EAF5FF] text-[#0B3A8C] text-xs font-bold cursor-pointer"
                  >
                    Submit Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      required
                      placeholder="Full Name *"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
                    />
                    <VerifiedEmailInput
                      required
                      placeholder="Google / Active Email *"
                      value={formData.email}
                      onChange={(email) => setFormData({ ...formData, email })}
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <CountryPhoneInput
                      required
                      value={formData.phone}
                      onChange={(phone) => setFormData({ ...formData, phone })}
                    />
                    <select
                      value={formData.courseId}
                      onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm bg-white"
                    >
                      {courses.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <select
                      value={formData.inquiryType}
                      onChange={(e) => setFormData({ ...formData, inquiryType: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm bg-white"
                    >
                      <option value="admission">Course Admission &amp; Syllabus</option>
                      <option value="counseling">1-on-1 Career Counselling</option>
                      <option value="scholarship">Zero-Cost EMI &amp; Scholarship</option>
                      <option value="corporate">Corporate Team Training</option>
                    </select>
                    <select
                      value={formData.preferredChannel}
                      onChange={(e) =>
                        setFormData({ ...formData, preferredChannel: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm bg-white"
                    >
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Phone Call">Phone Call</option>
                      <option value="Email">Email</option>
                    </select>
                  </div>

                  <textarea
                    rows={4}
                    placeholder="Share your questions or career goals..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
                  />

                  <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={loading} icon={Send}>
                    {loading ? 'Sending Inquiry...' : 'Send Online Inquiry'}
                  </CTAButton>
                </form>
              )}
            </div>
          </div>
        </section>

        <section className="py-16 bg-[#F8FBFE] border-t border-[#E1ECF8]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <SectionHeading
              badge="COMMON QUESTIONS"
              title="Frequently Asked"
              gradientWord="Admissions Questions"
            />
            <FaqAccordion />
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}
