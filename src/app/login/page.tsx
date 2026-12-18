'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, AlertCircle, KeyRound } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { submitWeb3Forms } from '@/utils/web3forms';

export default function LoginPage() {
  const router = useRouter();
  const { setSessionUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Admin MFA challenge state
  const [challengeToken, setChallengeToken] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaNotice, setMfaNotice] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await ApiService.login({ email: email.trim(), password });
      if (res.mfaRequired && res.challengeToken) {
        setChallengeToken(res.challengeToken);
        setMfaNotice(
          res.mfaDeliveryWarning
            ? `Enter your 6-digit Authenticator App code. (Email OTP unavailable: ${res.mfaDeliveryWarning}. Copy SMTP_USER & SMTP_PASS from backend/.env into Render → Environment to enable Email OTP.)`
            : res.message ||
                'A 6-digit verification OTP has been dispatched to your Admin email, or use your Authenticator App code.'
        );
        return;
      }
      setSessionUser(res.user, res.accessToken);
      const isAdmin = res.user.role === 'Admin' || res.user.role === 'SuperAdmin';
      router.push(isAdmin ? '/admin' : '/learn');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeToken) return;
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await ApiService.verifyMfa({ challengeToken, code: mfaCode.trim() });
      setSessionUser(res.user, res.accessToken);
      router.push('/admin');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Invalid MFA verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    if (!challengeToken) return;
    setErrorMsg('');
    setSendingOtp(true);
    try {
      const res = await ApiService.sendMfaEmailOtp(challengeToken);
      await submitWeb3Forms({
        name: email.trim() || 'RIS Admin',
        email: email.trim() || 'risnextgenpvtltd@gmail.com',
        subject: `[Admin MFA OTP Requested] ${email.trim()}`,
        formType: 'Admin MFA Email OTP Alert',
        message: `Admin MFA email verification OTP dispatched to ${email.trim()}.`
      });
      setMfaNotice(res.message || 'Verification code sent to your email.');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to send email OTP.');
    } finally {
      setSendingOtp(false);
    }
  };

  return (
    <PublicLayout>
      <section className="py-16 md:py-24 bg-gradient-to-b from-[#EAF5FF]/70 via-white to-[#F8FBFE] min-h-[75vh] flex items-center">
        <div className="max-w-md w-full mx-auto px-4">
          <div className="bg-white rounded-3xl border border-[#D8E8F8] shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] p-7 text-white text-center">
              <div className="w-12 h-12 rounded-2xl bg-white/15 mx-auto flex items-center justify-center mb-3">
                {challengeToken ? <KeyRound className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
              </div>
              <h1 className="font-heading font-extrabold text-3xl">
                {challengeToken ? 'Admin MFA Verification' : 'RIS NextGen LMS Login'}
              </h1>
              <p className="text-xs text-blue-100/90 mt-1">
                {challengeToken
                  ? 'Two-step verification for administrative accounts'
                  : 'Sign in to access your Student Learning Portal or Admin Console'}
              </p>
            </div>

            <div className="p-7">
              {errorMsg && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2 mb-4">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {challengeToken ? (
                <form onSubmit={handleMfaSubmit} className="space-y-4">
                  {mfaNotice && (
                    <div className="p-3 rounded-xl bg-[#EAF5FF] text-[#0B3A8C] text-xs font-medium">
                      {mfaNotice}
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1.5">
                      6-Digit Verification Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={8}
                      placeholder="123456"
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-center font-mono text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-[#00A8F0]"
                    />
                  </div>
                  <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={loading}>
                    {loading ? 'Verifying...' : 'Verify & Open Admin Console'}
                  </CTAButton>
                  <button
                    type="button"
                    disabled={sendingOtp}
                    onClick={handleSendEmailOtp}
                    className="w-full text-xs font-semibold text-[#1565C0] hover:underline py-1 cursor-pointer disabled:opacity-60"
                  >
                    {sendingOtp
                      ? 'Sending 6-digit OTP to Admin Email...'
                      : 'Resend 6-digit OTP to my Admin Email'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChallengeToken(null);
                      setMfaCode('');
                      setMfaNotice('');
                      setErrorMsg('');
                    }}
                    className="w-full text-[11px] font-medium text-[#5B6B82] hover:text-[#0A1A33] cursor-pointer"
                  >
                    &larr; Back to Email &amp; Password Login
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8E8F8] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8F0]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-bold uppercase text-[#0A1A33]">
                        Password *
                      </label>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-semibold text-[#1565C0] hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-3.5" />
                      <input
                        type="password"
                        required
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8E8F8] text-sm focus:outline-none focus:ring-2 focus:ring-[#00A8F0]"
                      />
                    </div>
                  </div>

                  <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={loading}>
                    {loading ? 'Signing In...' : 'Sign In to Portal'}
                  </CTAButton>

                  <p className="text-center text-xs text-[#5B6B82] pt-2">
                    New to RIS NextGen?{' '}
                    <Link href="/register" className="text-[#1565C0] font-bold hover:underline">
                      Create Student Account
                    </Link>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
