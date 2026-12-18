'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, KeyRound, Mail, RefreshCw } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { VerifiedEmailInput } from '@/components/VerifiedEmailInput';
import { ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { submitWeb3Forms } from '@/utils/web3forms';

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const initialEmail = params.get('email') || '';
  const { user, refreshUser } = useAuth();

  const [status, setStatus] = useState<'form' | 'loading' | 'success' | 'error'>(
    token ? 'loading' : 'form'
  );
  const [message, setMessage] = useState(
    token ? 'Verifying your email address...' : ''
  );
  const [email, setEmail] = useState(initialEmail || user?.email || '');
  const [otp, setOtp] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!email && user?.email) {
      setEmail(user.email);
    }
  }, [user?.email, email]);

  useEffect(() => {
    if (!token) return;
    setStatus('loading');
    ApiService.verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
        refreshUser().catch(() => {});
      })
      .catch((err) => {
        setStatus('error');
        setMessage((err as Error).message || 'Verification failed or expired.');
      });
  }, [token, refreshUser]);

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setNotice('');
    setSubmitting(true);
    try {
      const res = await ApiService.verifyEmailOtp({
        email: email.trim(),
        otp: otp.trim()
      });
      await refreshUser().catch(() => {});
      setStatus('success');
      setMessage(res.message || 'Email verified successfully via 6-digit OTP!');
    } catch (err) {
      setMessage((err as Error).message || 'Invalid or expired 6-digit verification OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async () => {
    if (!email.trim()) {
      setMessage('Enter your registered email address first.');
      return;
    }
    setMessage('');
    setNotice('');
    setResending(true);
    try {
      const res = await ApiService.sendVerificationOtp(email.trim());
      await submitWeb3Forms({
        name: user?.fullName || email.trim(),
        email: email.trim(),
        subject: `[Email Verification OTP] Requested for ${email.trim()}`,
        formType: 'Email Verification OTP Request',
        message: `User requested a 6-digit email verification OTP for ${email.trim()}.`
      });
      setNotice(
        res.message ||
          'If an unverified account matches this email, a 6-digit verification OTP has been emailed.'
      );
    } catch (err) {
      setMessage((err as Error).message || 'Could not dispatch verification OTP.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 border border-[#D8E8F8] shadow-xl">
      {status === 'loading' && (
        <p className="text-sm text-[#5B6B82] text-center">{message}</p>
      )}
      {status === 'success' && (
        <div className="space-y-4 text-center">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
          <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Email Verified</h1>
          <p className="text-sm text-[#5B6B82]">{message}</p>
          <CTAButton href="/learn" variant="gradient">
            Open Student LMS
          </CTAButton>
        </div>
      )}
      {(status === 'form' || status === 'error') && (
        <div className="space-y-5">
          <div className="text-center space-y-2">
            {status === 'error' ? (
              <XCircle className="w-12 h-12 text-rose-600 mx-auto" />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[#EAF5FF] text-[#0B3A8C] mx-auto flex items-center justify-center">
                <KeyRound className="w-6 h-6" />
              </div>
            )}
            <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">
              Verify Email via 6-Digit OTP
            </h1>
            <p className="text-xs text-[#5B6B82]">
              Enter the 6-digit verification OTP sent to your inbox, or request a fresh OTP below.
            </p>
          </div>

          {message && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center">
              {message}
            </div>
          )}
          {notice && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold text-center">
              {notice}
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
                Account Email *
              </label>
              <VerifiedEmailInput
                required
                value={email}
                onChange={setEmail}
                placeholder="yourname@gmail.com"
                className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
                6-Digit Email OTP *
              </label>
              <input
                type="text"
                inputMode="numeric"
                required
                maxLength={6}
                pattern="\d{6}"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-center font-mono text-xl tracking-[0.4em]"
              />
            </div>

            <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={submitting}>
              {submitting ? 'Verifying OTP...' : 'Verify Email OTP'}
            </CTAButton>

            <button
              type="button"
              disabled={resending}
              onClick={handleSendOtp}
              className="w-full py-2.5 rounded-xl border border-[#D8E8F8] text-xs font-semibold text-[#0B3A8C] hover:bg-[#EAF5FF] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {resending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
              <span>{resending ? 'Sending OTP...' : 'Send / Resend 6-Digit OTP'}</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <PublicLayout>
      <section className="py-20 bg-[#F8FBFE] min-h-[70vh] flex items-center">
        <div className="max-w-md w-full mx-auto px-4">
          <Suspense fallback={<div className="p-8 bg-white rounded-3xl text-center text-sm">Verifying...</div>}>
            <VerifyEmailContent />
          </Suspense>
        </div>
      </section>
    </PublicLayout>
  );
}
