'use client';

import React, { useEffect, useState } from 'react';
import { Send, CheckCircle2, User, BookOpen, AlertCircle } from 'lucide-react';
import { CTAButton } from './CTAButton';
import { CountryPhoneInput } from './CountryPhoneInput';
import { VerifiedEmailInput } from './VerifiedEmailInput';
import { ApiService } from '@/services/api';
import { submitWeb3Forms } from '@/utils/web3forms';
import { Course } from '@/types/lms';

interface LeadFormProps {
  preselectedCourseId?: string;
  variant?: 'light' | 'dark';
  courses?: Course[];
  onSuccess?: () => void;
}

export function LeadForm({
  preselectedCourseId = '',
  variant = 'light',
  courses: propCourses,
  onSuccess
}: LeadFormProps) {
  const [courses, setCourses] = useState<Course[]>(propCourses || []);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    courseId: preselectedCourseId || '',
    experience: 'Fresher / Final Year Student'
  });
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (propCourses && propCourses.length > 0) {
      setCourses(propCourses);
      if (!formData.courseId) {
        setFormData((prev) => ({ ...prev, courseId: propCourses[0]._id }));
      }
      return;
    }
    ApiService.getCourses({ limit: '12' })
      .then((res) => {
        const list = res.items || [];
        setCourses(list);
        if (list.length > 0 && !formData.courseId) {
          setFormData((prev) => ({ ...prev, courseId: list[0]._id }));
        }
      })
      .catch(() => {});
  }, [propCourses]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await ApiService.submitContact({
        ...formData,
        inquiryType: 'counseling',
        preferredChannel: 'WhatsApp',
        message: 'Requested free 1-on-1 career counselling call via LeadForm.'
      });
      const selectedCourse = courses.find((c) => c._id === formData.courseId);
      await submitWeb3Forms({
        name: formData.fullName,
        email: formData.email,
        subject: `[Callback Lead ${res.ticketCode || ''}] ${formData.fullName}`,
        formType: '1-on-1 Counselling Lead Form',
        message: `Requested free 1-on-1 career counselling call (${formData.experience}).`,
        extraFields: {
          ticket_code: res.ticketCode,
          phone: formData.phone,
          course: selectedCourse?.title || formData.courseId,
          experience: formData.experience
        }
      });
      setSubmittedCode(res.ticketCode || 'INQ-LOGGED');
      onSuccess?.();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not submit inquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const isDark = variant === 'dark';

  if (submittedCode) {
    return (
      <div
        className={`p-7 rounded-2xl text-center border ${
          isDark
            ? 'bg-white/10 border-white/20 text-white'
            : 'bg-[#EAF5FF] border-[#CDE3FB] text-[#0A1A33]'
        }`}
      >
        <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-500 mx-auto flex items-center justify-center mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h4 className="font-heading font-bold text-2xl mb-2">Callback Request Confirmed</h4>
        <p className={`text-sm ${isDark ? 'text-blue-100/85' : 'text-[#5B6B82]'} max-w-sm mx-auto mb-3`}>
          Thank you, <strong>{formData.fullName}</strong>. Reference ID:{' '}
          <span className="font-mono font-bold">{submittedCode}</span>. An advisor will contact{' '}
          <strong>{formData.phone}</strong> shortly.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedCode(null);
            setFormData({
              fullName: '',
              email: '',
              phone: '',
              courseId: courses[0]?._id || '',
              experience: 'Fresher / Final Year Student'
            });
          }}
          className="text-xs font-semibold text-[#00A8F0] hover:underline cursor-pointer"
        >
          Submit another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs font-semibold text-rose-600 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div>
        <label
          className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
            isDark ? 'text-blue-100' : 'text-[#0A1A33]'
          }`}
        >
          Full Name *
        </label>
        <div className="relative">
          <User className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            required
            placeholder="e.g. Rahul Sharma"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#00A8F0] transition-all ${
              isDark
                ? 'bg-white/10 border-white/20 text-white placeholder-blue-200/50 focus:bg-white/15'
                : 'bg-white border-[#D8E8F8] text-[#0A1A33] placeholder-slate-400'
            }`}
          />
        </div>
      </div>

      <div>
        <label
          className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
            isDark ? 'text-blue-100' : 'text-[#0A1A33]'
          }`}
        >
          Google / Active Email Address *
        </label>
        <VerifiedEmailInput
          required
          placeholder="yourname@gmail.com"
          value={formData.email}
          onChange={(email) => setFormData({ ...formData, email })}
          className="w-full px-4 py-3 rounded-xl text-sm border border-[#D8E8F8] bg-white text-[#0A1A33] placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00A8F0]"
        />
      </div>

      <div>
        <label
          className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
            isDark ? 'text-blue-100' : 'text-[#0A1A33]'
          }`}
        >
          Phone / WhatsApp (All Countries) *
        </label>
        <CountryPhoneInput
          required
          value={formData.phone}
          onChange={(phone) => setFormData({ ...formData, phone })}
        />
      </div>

      <div>
        <label
          className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
            isDark ? 'text-blue-100' : 'text-[#0A1A33]'
          }`}
        >
          Interested Program
        </label>
        <div className="relative">
          <BookOpen className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <select
            value={formData.courseId}
            onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
            className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#00A8F0] transition-all appearance-none cursor-pointer ${
              isDark
                ? 'bg-[#0B3A8C] border-white/20 text-white'
                : 'bg-white border-[#D8E8F8] text-[#0A1A33]'
            }`}
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id} className="text-[#0A1A33] bg-white">
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          className={`block text-xs font-semibold uppercase tracking-wider mb-1.5 ${
            isDark ? 'text-blue-100' : 'text-[#0A1A33]'
          }`}
        >
          Current Status
        </label>
        <select
          value={formData.experience}
          onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
          className={`w-full px-4 py-3 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-[#00A8F0] transition-all cursor-pointer ${
            isDark
              ? 'bg-[#0B3A8C] border-white/20 text-white'
              : 'bg-white border-[#D8E8F8] text-[#0A1A33]'
          }`}
        >
          <option value="Fresher / Final Year Student" className="text-[#0A1A33] bg-white">
            Fresher / Final Year Student
          </option>
          <option value="1 - 3 Years Working Professional" className="text-[#0A1A33] bg-white">
            1 - 3 Years Working Professional
          </option>
          <option value="3+ Years Senior Professional" className="text-[#0A1A33] bg-white">
            3+ Years Senior Professional
          </option>
          <option value="Non-Tech Seeking Domain Switch" className="text-[#0A1A33] bg-white">
            Non-Tech Seeking Domain Switch
          </option>
        </select>
      </div>

      <CTAButton
        type="submit"
        variant={isDark ? 'white' : 'gradient'}
        size="lg"
        fullWidth
        disabled={loading}
        icon={Send}
        iconPosition="right"
      >
        {loading ? 'Submitting Request...' : 'Request Free Callback'}
      </CTAButton>
    </form>
  );
}
