'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AdminStudentDetailContent } from '@/admin/AdminStudentDetailDrawer';

export default function AdminStudentDetailPage() {
  const params = useParams<{ id: string }>();
  const studentId = String(params?.id || '');

  return (
    <div className="space-y-4">
      <Link
        href="/admin/students"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3A8C] hover:underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Students Directory</span>
      </Link>
      {studentId && <AdminStudentDetailContent studentId={studentId} />}
    </div>
  );
}
