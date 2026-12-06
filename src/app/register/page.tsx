'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Lock, AlertCircle, GraduationCap } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { CountryPhoneInput } from '@/components/CountryPhoneInput';
import { VerifiedEmailInput } from '@/components/VerifiedEmailInput';
import { validateClientEmail } from '@/utils/validation';
import { ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

export default function RegisterPage() {
  const router = useRouter();
  const { setSessionUser } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const check = validateClientEmail(formData.email);
    if (!check.valid) {
      setErrorMsg(check.error || 'Please enter a valid Google / active email ID.');
      return;
    }
    setLoading(true);
    try {
      const res = await ApiService.register(formData);
      setSessionUser(res.user, res.accessToken);
      router.push('/learn');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="py-16 md:py-24 bg-gradient-to-b from-[#EAF5FF]/70 via-white to-[#F8FBFE] min-h-[75vh] flex items-center">
        <div className="max-w-md w-full mx-auto px-4">
          <div className="bg-white rounded-3xl border border-[#D8E8F8] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] p-7 text-white text-center">
              <div className="w-12 h-12 rounded-2xl bg-white/15 mx-auto flex items-center justify-center mb-3">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h1 className="font-heading font-extrabold text-3xl">Student Registration</h1>
              <p className="text-xs text-blue-100/90 mt-1">
                Create your RIS NextGen learner account to access cohorts &amp; LMS tools
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-7 space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Priya Sharma"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
                  Google / Active Email Address *
                </label>
                <VerifiedEmailInput
                  required
                  value={formData.email}
                  onChange={(email) => setFormData({ ...formData, email })}
                  placeholder="yourname@gmail.com"
                  className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
                  Phone / WhatsApp (Any Country) *
                </label>
                <CountryPhoneInput
                  required
                  value={formData.phone}
                  onChange={(phone) => setFormData({ ...formData, phone })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
                  Password (min 8 chars) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Create strong password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
                  />
                </div>
              </div>

              <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account & Continue'}
              </CTAButton>

              <p className="text-center text-xs text-[#5B6B82] pt-2">
                Already have an account?{' '}
                <Link href="/login" className="text-[#1565C0] font-bold hover:underline">
                  Student Login
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
