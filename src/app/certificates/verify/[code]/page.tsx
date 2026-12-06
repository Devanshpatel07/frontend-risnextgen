'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Award, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';
import { CertificateItem } from '@/types/lms';
import { formatShortDate } from '@/utils/format';

export default function VerifyCertificatePage() {
  const params = useParams();
  const code = String(params?.code || '');
  const [cert, setCert] = useState<CertificateItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!code) return;
    ApiService.verifyCertificate(code)
      .then((res) => setCert(res.certificate))
      .catch((err) => setError((err as Error).message || 'Credential not found.'))
      .finally(() => setLoading(false));
  }, [code]);

  return (
    <PublicLayout>
      <section className="py-20 bg-[#F8FBFE] min-h-[70vh] flex items-center">
        <div className="max-w-2xl mx-auto px-4 w-full">
          {loading ? (
            <div className="p-10 rounded-3xl bg-white border border-[#D8E8F8] text-center text-sm text-[#5B6B82]">
              Verifying credential {code}...
            </div>
          ) : error || !cert ? (
            <div className="p-10 rounded-3xl bg-white border border-rose-200 text-center shadow-lg">
              <XCircle className="w-12 h-12 text-rose-600 mx-auto mb-3" />
              <h1 className="font-heading font-bold text-3xl text-[#0A1A33] mb-2">
                Invalid Credential
              </h1>
              <p className="text-sm text-[#5B6B82] mb-6">{error}</p>
              <CTAButton href="/" variant="gradient">Return Home</CTAButton>
            </div>
          ) : (
            <div className="p-8 sm:p-10 rounded-3xl bg-white border-2 border-[#0B3A8C] shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E1ECF8]">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase text-[#0B3A8C]">
                  <ShieldCheck className="w-4 h-4 text-[#00A8F0]" />
                  <span>RIS NextGen Official Verification</span>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    cert.status === 'issued'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {cert.status === 'issued' ? 'Verified Active' : 'Revoked'}
                </span>
              </div>

              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-2xl bg-[#EAF5FF] text-[#E39D2D] mx-auto flex items-center justify-center mb-4">
                  <Award className="w-9 h-9" />
                </div>
                <p className="text-xs uppercase tracking-widest text-[#5B6B82] font-bold">
                  Certificate of Completion
                </p>
                <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#0A1A33] mt-1">
                  {cert.recipientName}
                </h1>
                <p className="text-sm text-[#5B6B82] mt-2">
                  Successfully completed the online training cohort:
                </p>
                <h2 className="font-heading font-bold text-2xl text-[#0B3A8C] mt-1">
                  {cert.courseTitle}
                </h2>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-[#F8FBFE] border border-[#E1ECF8] text-xs">
                <div>
                  <span className="text-[#5B6B82] block">Credential ID</span>
                  <span className="font-mono font-bold text-[#0A1A33]">{cert.certificateCode}</span>
                </div>
                <div>
                  <span className="text-[#5B6B82] block">Issued On</span>
                  <span className="font-bold text-[#0A1A33]">{formatShortDate(cert.issuedAt)}</span>
                </div>
                <div>
                  <span className="text-[#5B6B82] block">Completion Score</span>
                  <span className="font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {cert.completionPercent}%
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </PublicLayout>
  );
}
