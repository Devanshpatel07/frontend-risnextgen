'use client';

import React, { useEffect, useState } from 'react';
import { Radio, ExternalLink, Calendar, UserCheck, CheckCircle2 } from 'lucide-react';
import { ApiService } from '@/services/api';
import { LiveSession } from '@/types/lms';
import { EmptyStateBox } from '@/dashboard/DashboardCards';
import { formatDateTime } from '@/utils/format';

export default function StudentLiveClassesPage() {
  const [sessions, setSessions] = useState<LiveSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiService.listLiveSessions()
      .then((res) => setSessions(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Live Classes</h1>
        <p className="text-sm text-[#5B6B82]">
          Scheduled online masterclasses at 6:00 PM IST with direct Zoom / Google Meet joining links.
        </p>
      </div>

      {loading ? (
        <div className="text-sm text-[#5B6B82]">Loading live schedule...</div>
      ) : sessions.length === 0 ? (
        <EmptyStateBox
          title="No Live Classes Scheduled Yet"
          description="Upcoming live workshops for your enrolled courses will appear here."
        />
      ) : (
        <div className="space-y-4">
          {sessions.map((cls) => (
            <div
              key={cls._id}
              className="bg-white rounded-2xl p-5 sm:p-6 border border-[#D8E8F8] flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded-md font-bold bg-[#EAF5FF] text-[#0B3A8C]">
                    {(cls.course as any)?.title}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md font-bold bg-emerald-100 text-emerald-700 uppercase">
                    {cls.status}
                  </span>
                  {cls.myAttendance && (
                    <span className="px-2.5 py-0.5 rounded-md font-bold bg-[#28AEB7]/15 text-[#0D2C63] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#28AEB7]" />
                      Attendance: {cls.myAttendance.status}
                    </span>
                  )}
                </div>

                <h2 className="font-heading font-bold text-xl text-[#0A1A33]">{cls.title}</h2>
                {cls.description && (
                  <p className="text-xs text-[#5B6B82]">{cls.description}</p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#5B6B82] pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#00A8F0]" />
                    {formatDateTime(cls.scheduledAt)} ({cls.timingLabel})
                  </span>
                  <span className="flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#0B3A8C]" />
                    {cls.instructorName}
                  </span>
                  <span className="flex items-center gap-1">
                    <Radio className="w-3.5 h-3.5 text-[#00A8F0]" />
                    {cls.platform}
                    {cls.meetingPasscode ? ` (Passcode: ${cls.meetingPasscode})` : ''}
                  </span>
                </div>
              </div>

              {cls.status !== 'completed' && cls.status !== 'cancelled' && (
                <a
                  href={cls.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0] text-white text-xs font-bold flex items-center justify-center gap-2 shrink-0 hover:shadow-md"
                >
                  <span>Join Online Class</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
