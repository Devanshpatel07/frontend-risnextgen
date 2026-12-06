'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email address...');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification token missing.');
      return;
    }
    ApiService.verifyEmail(token)
      .then((res) => {
        setStatus('success');
        setMessage(res.message || 'Email verified successfully!');
      })
      .catch((err) => {
        setStatus('error');
        setMessage((err as Error).message || 'Verification failed or expired.');
      });
  }, [token]);

  return (
    <div className="bg-white rounded-3xl p-8 border border-[#D8E8F8] shadow-xl text-center">
      {status === 'loading' && <p className="text-sm text-[#5B6B82]">{message}</p>}
      {status === 'success' && (
        <div className="space-y-4">
          <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
          <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Email Verified</h1>
          <p className="text-sm text-[#5B6B82]">{message}</p>
          <CTAButton href="/learn" variant="gradient">Open Student LMS</CTAButton>
        </div>
      )}
      {status === 'error' && (
        <div className="space-y-4">
          <XCircle className="w-14 h-14 text-rose-600 mx-auto" />
          <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Verification Issue</h1>
          <p className="text-sm text-[#5B6B82]">{message}</p>
          <CTAButton href="/login" variant="outline">Back to Login</CTAButton>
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
