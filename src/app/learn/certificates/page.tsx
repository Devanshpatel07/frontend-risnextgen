'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, ExternalLink, ShieldCheck } from 'lucide-react';
import { ApiService } from '@/services/api';
import { CertificateItem } from '@/types/lms';
import { EmptyStateBox } from '@/dashboard/DashboardCards';
import { formatShortDate } from '@/utils/format';

export default function StudentCertificatesPage() {
  const [certs, setCerts] = useState<CertificateItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiService.getMyCertificates()
      .then((res) => setCerts(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">My Certificates</h1>
        <p className="text-sm text-[#5B6B82]">
          Verified digital credentials earned upon completing RIS NextGen online cohorts.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-[#5B6B82]">Loading certificates...</div>
      ) : certs.length === 0 ? (
        <EmptyStateBox
          title="No Certificates Issued Yet"
          description="Complete 100% of lessons in an enrolled course to automatically earn a verifiable certificate."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {certs.map((cert) => (
            <div
              key={cert._id}
              className="bg-white rounded-3xl p-6 border-2 border-[#0B3A8C]/20 shadow-md relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EAF5FF] text-[#E39D2D] flex items-center justify-center">
                  <Award className="w-7 h-7" />
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Verified
                </span>
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-[#5B6B82]">
                Certificate of Completion
              </p>
              <h2 className="font-heading font-extrabold text-2xl text-[#0A1A33] mt-1">
                {cert.courseTitle}
              </h2>
              <p className="text-xs text-[#5B6B82] mt-1">
                Issued to <strong>{cert.recipientName}</strong> on {formatShortDate(cert.issuedAt)}
              </p>

              <div className="mt-5 pt-4 border-t border-[#E1ECF8] flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xs font-bold text-[#0B3A8C]">
                  {cert.certificateCode}
                </span>
                <Link
                  href={`/certificates/verify/${cert.certificateCode}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold hover:bg-[#1565C0]"
                >
                  <span>Verify Public Credential</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
