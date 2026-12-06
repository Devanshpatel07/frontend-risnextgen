'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';

function ResetPasswordContent() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      await ApiService.resetPassword({ token: token.trim(), newPassword });
      setDone(true);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 border border-[#D8E8F8] shadow-xl">
      <h1 className="font-heading font-bold text-3xl text-[#0A1A33] mb-2">Reset Password</h1>
      <p className="text-xs text-[#5B6B82] mb-6">
        Enter your reset token and choose a new password (minimum 8 characters).
      </p>

      {done ? (
        <div className="text-center py-4 space-y-4">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <p className="text-sm text-[#0A1A33]">Your password has been updated successfully.</p>
          <CTAButton href="/login" variant="gradient">Sign In Now</CTAButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}
          <input
            type="text"
            required
            placeholder="Reset token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-[#D8E8F8] text-sm font-mono"
          />
          <div className="relative">
            <Lock className="w-4 h-4 text-[#5B6B82] absolute left-3.5 top-3.5" />
            <input
              type="password"
              required
              minLength={8}
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#D8E8F8] text-sm"
            />
          </div>
          <CTAButton type="submit" variant="gradient" size="lg" fullWidth disabled={loading}>
            {loading ? 'Updating...' : 'Update Password'}
          </CTAButton>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <PublicLayout>
      <section className="py-20 bg-[#F8FBFE] min-h-[70vh] flex items-center">
        <div className="max-w-md w-full mx-auto px-4">
          <Suspense fallback={<div className="p-8 bg-white rounded-3xl text-center text-sm">Loading...</div>}>
            <ResetPasswordContent />
          </Suspense>
        </div>
      </section>
    </PublicLayout>
  );
}
