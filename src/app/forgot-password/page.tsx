'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, CheckCircle2, AlertCircle } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await ApiService.forgotPassword(email.trim());
      setDone(true);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <section className="py-20 bg-[#F8FBFE] min-h-[70vh] flex items-center">
        <div className="max-w-md w-full mx-auto px-4">
          <div className="bg-white rounded-3xl p-8 border border-[#D8E8F8] shadow-xl">
            <h1 className="font-heading font-bold text-3xl text-[#0A1A33] mb-2">
              Forgot Password
            </h1>
            <p className="text-xs text-[#5B6B82] mb-6">
              Enter your registered email address and we will dispatch a reset token link.
            </p>

            {done ? (
              <div className="text-center py-4 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                <p className="text-sm text-[#0A1A33]">
                  If <strong>{email}</strong> matches an account, a reset link has been sent.
                </p>
                <CTAButton href="/login" variant="gradient">Return to Login</CTAButton>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{errorMsg}</span>
                  </div>
                )}
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    placeholder="Enter your account email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
                  />
                </div>
                <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={loading}>
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </CTAButton>
                <div className="text-center">
                  <Link href="/login" className="text-xs font-semibold text-[#1565C0] hover:underline">
                    Back to Login
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
