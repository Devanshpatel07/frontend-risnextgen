'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, Clock, CheckCircle2, ShieldCheck } from 'lucide-react';
import { ApiService } from '@/services/api';
import { Lesson } from '@/types/lms';
import { EmptyStateBox } from '@/dashboard/DashboardCards';

export default function StudentRecordingsPage() {
  const [recordings, setRecordings] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [courseFilter, setCourseFilter] = useState('All');

  useEffect(() => {
    ApiService.getMyRecordings()
      .then((res) => setRecordings(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const courseTitles = Array.from(
    new Set(recordings.map((r) => (r.course as any)?.title).filter(Boolean))
  );

  const visible = recordings.filter(
    (r) => courseFilter === 'All' || (r.course as any)?.title === courseFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Course Recordings</h1>
          <p className="text-sm text-[#5B6B82]">
            Protected HD live session replays restricted exclusively to enrolled cohorts.
          </p>
        </div>

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-4 py-2 rounded-xl border border-[#D8E8F8] bg-white text-xs font-semibold text-[#0A1A33]"
        >
          <option value="All">All Enrolled Courses</option>
          {courseTitles.map((title) => (
            <option key={title} value={title}>{title}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-sm text-[#5B6B82]">Loading authorized recordings...</div>
      ) : visible.length === 0 ? (
        <EmptyStateBox
          title="No Recordings Available"
          description="Once enrolled, your recorded live sessions appear here automatically."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visible.map((rec) => {
            const crs = rec.course as any;
            const mod = rec.module as any;
            const isDone = rec.progress?.isCompleted;
            return (
              <div
                key={rec._id}
                className="bg-white rounded-2xl border border-[#D8E8F8] overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
              >
                <div>
                  <div className="relative h-40 bg-slate-900 overflow-hidden">
                    <img
                      src={rec.videoAsset?.thumbnailUrl || '/logo.jpg'}
                      alt={rec.title}
                      className="w-full h-full object-cover opacity-80"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/60 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      Authorized Replay
                    </span>
                    {isDone && (
                      <span className="absolute top-3 right-3 px-2 py-1 rounded-md bg-emerald-500 text-white text-[10px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Watched
                      </span>
                    )}
                  </div>

                  <div className="p-5">
                    <span className="text-[11px] font-bold text-[#00A8F0] uppercase">
                      {crs?.title}
                    </span>
                    <h2 className="font-heading font-bold text-lg text-[#0A1A33] mt-1 line-clamp-2">
                      {rec.title}
                    </h2>
                    <div className="text-xs text-[#5B6B82] mt-2 flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#00A8F0]" />
                        {rec.durationLabel}
                      </span>
                      <span>&bull;</span>
                      <span>{mod?.title || 'Module'}</span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    href={`/learn/courses/${crs?.slug || ''}?lesson=${rec._id}`}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold hover:bg-[#1565C0] flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Watch in Protected Player</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
