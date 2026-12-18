'use client';

import React, { useEffect, useState } from 'react';
import { Save, CheckCircle2, Mail, AlertCircle } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { submitWeb3Forms } from '@/utils/web3forms';
import { CTAButton } from '@/components/CTAButton';
import { CountryPhoneInput } from '@/components/CountryPhoneInput';

export default function StudentProfilePage() {
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setPhone(user.phone || '');
      setHeadline(user.headline || '');
      setBio(user.bio || '');
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setErrorMsg('');
    try {
      await ApiService.updateProfile({ fullName, phone, headline, bio });
      await refreshUser();
      setMsg('Profile updated in MongoDB.');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerify = async () => {
    setErrorMsg('');
    setMsg('');
    try {
      const res = await ApiService.resendVerification();
      if (user?.email) {
        await submitWeb3Forms({
          name: user.fullName || 'RIS Student',
          email: user.email,
          subject: `[Email Verification OTP] Requested by ${user.email}`,
          formType: 'Profile Email OTP Request',
          message: `Student requested 6-digit email verification OTP from profile.`
        });
      }
      setMsg(res.message || 'Verification OTP sent to your email.');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to send verification email.');
    }
  };

  const handleVerifyProfileOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    setErrorMsg('');
    setMsg('');
    setVerifyingOtp(true);
    try {
      const res = await ApiService.verifyEmailOtp({ email: user.email, otp: otpInput.trim() });
      await refreshUser();
      setOtpInput('');
      setMsg(res.message || 'Email verified successfully!');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Invalid or expired 6-digit OTP.');
    } finally {
      setVerifyingOtp(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">My Profile</h1>
        <p className="text-sm text-[#5B6B82]">
          Manage your student identity, contact phone, and verification status.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D8E8F8] shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#E1ECF8]">
          <div>
            <div className="font-heading font-bold text-xl text-[#0A1A33]">{user?.email}</div>
            <div className="text-xs text-[#5B6B82]">
              Student ID: <strong className="font-mono">{user?.studentCode || 'N/A'}</strong> &bull;
              Location: Remote / Online
            </div>
          </div>

          {user?.emailVerified ? (
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
              Email Verified
            </span>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleResendVerify}
                className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send 6-Digit Email OTP</span>
              </button>
              <form onSubmit={handleVerifyProfileOtp} className="flex items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="\d{6}"
                  placeholder="6-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-28 px-2.5 py-1.5 rounded-xl border border-[#D8E8F8] text-xs font-mono text-center"
                />
                <button
                  type="submit"
                  disabled={verifyingOtp || otpInput.length !== 6}
                  className="px-3 py-1.5 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                >
                  {verifyingOtp ? '...' : 'Verify'}
                </button>
              </form>
            </div>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
              WhatsApp / Phone Number (All Countries)
            </label>
            <CountryPhoneInput
              value={phone}
              onChange={(val) => setPhone(val)}
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">
              Career Headline
            </label>
            <input
              type="text"
              placeholder="e.g. Aspiring Cloud Security Engineer"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#0A1A33] mb-1">Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
            />
          </div>

          <CTAButton type="submit" variant="gradient" disabled={saving} icon={Save}>
            {saving ? 'Saving Profile...' : 'Save Changes'}
          </CTAButton>
        </form>
      </div>
    </div>
  );
}
