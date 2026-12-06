'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Clock,
  CheckCircle2,
  Play,
  Radio,
  FileText,
  Bell,
  Megaphone,
  Award,
  ArrowRight
} from 'lucide-react';
import { DashboardStatCard, EmptyStateBox } from '@/dashboard/DashboardCards';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import {
  AnnouncementItem,
  AssignmentItem,
  Enrollment,
  LiveSession,
  NotificationItem
} from '@/types/lms';
import { formatDateTime, formatShortDate } from '@/utils/format';

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiService.getStudentDashboard()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-12 text-sm text-[#5B6B82]">Loading your learning dashboard...</div>;
  }

  const stats = data?.stats || {};
  const enrollments: Enrollment[] = data?.enrollments || [];
  const continueLearning: Enrollment | null = data?.continueLearning || null;
  const upcomingClasses: LiveSession[] = data?.upcomingClasses || [];
  const recentRecordings: any[] = data?.recentRecordings || [];
  const pendingAssignments: AssignmentItem[] = data?.pendingAssignments || [];
  const notifications: NotificationItem[] = data?.notifications || [];
  const announcements: AnnouncementItem[] = data?.announcements || [];

  return (
    <div className="space-y-8">
      {/* Welcome Header & Profile Snapshot */}
      <div className="bg-gradient-to-r from-[#0B3A8C] via-[#1565C0] to-[#00A8F0] rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-200">
            100% Online Live LMS Portal &bull; 6:00 PM IST
          </span>
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl mt-1">
            Welcome back, {user?.fullName}
          </h1>
          <p className="text-xs sm:text-sm text-blue-100/90 mt-1">
            {user?.email} &bull; ID: {user?.studentCode || 'LMS Student'} &bull;{' '}
            {user?.emailVerified ? 'Verified Account' : 'Email Verification Pending'}
          </p>
        </div>

        {continueLearning && (
          <CTAButton
            href={`/learn/courses/${continueLearning.course.slug}`}
            variant="white"
            size="md"
            icon={Play}
            iconPosition="left"
          >
            Continue Learning ({continueLearning.progressPercent}%)
          </CTAButton>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <DashboardStatCard
          title="Enrolled Courses"
          value={stats.enrolledCoursesCount ?? 0}
          subtext="Active online cohorts"
          icon={BookOpen}
          accentColor="#0B3A8C"
        />
        <DashboardStatCard
          title="Avg Completion"
          value={`${stats.averageCompletion ?? 0}%`}
          subtext={`${stats.totalLearningHours ?? 0} hrs watched`}
          icon={CheckCircle2}
          accentColor="#28AEB7"
        />
        <DashboardStatCard
          title="Pending Assignments"
          value={stats.pendingAssignmentsCount ?? 0}
          subtext="Action required"
          icon={FileText}
          accentColor="#E39D2D"
        />
        <DashboardStatCard
          title="Certificates"
          value={stats.certificatesCount ?? 0}
          subtext={`${stats.unreadNotificationsCount ?? 0} unread alerts`}
          icon={Award}
          accentColor="#1565C0"
        />
      </div>

      {/* Enrolled Courses Progress Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading font-bold text-2xl text-[#0A1A33]">
            My Enrolled Courses &amp; Progress
          </h2>
          <Link href="/learn/courses" className="text-xs font-bold text-[#1565C0] hover:underline">
            View All &rarr;
          </Link>
        </div>

        {enrollments.length === 0 ? (
          <EmptyStateBox
            title="No Active Course Enrollments Yet"
            description="Browse our 100% online live cohorts and reserve a seat to unlock HD recordings, assignments, and certificates."
            action={
              <CTAButton href="/courses" variant="gradient">
                Explore Online Cohorts
              </CTAButton>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {enrollments.map((enr) => (
              <div
                key={enr._id}
                className="bg-white rounded-2xl border border-[#D8E8F8] overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
              >
                <div>
                  <img
                    src={enr.course.thumbnailUrl}
                    alt={enr.course.title}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                      <span className="text-[#0B3A8C] bg-[#EAF5FF] px-2 py-0.5 rounded-md">
                        {enr.batchLabel} ({enr.batchDate})
                      </span>
                      <span className="text-[#00A8F0]">{enr.progressPercent}%</span>
                    </div>
                    <h3 className="font-heading font-bold text-lg text-[#0A1A33] line-clamp-2 mb-3">
                      {enr.course.title}
                    </h3>
                    <div className="w-full h-2 bg-[#EAF5FF] rounded-full overflow-hidden mb-3">
                      <div
                        className="h-full bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0]"
                        style={{ width: `${enr.progressPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <CTAButton
                    href={`/learn/courses/${enr.course.slug}`}
                    variant="gradient"
                    size="sm"
                    fullWidth
                    icon={ArrowRight}
                  >
                    {enr.progressPercent > 0 ? 'Continue Course' : 'Start Learning'}
                  </CTAButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Live Classes & Pending Assignments */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-[#D8E8F8]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-xl text-[#0A1A33] flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#00A8F0]" />
              <span>Upcoming Live Classes</span>
            </h3>
            <Link href="/learn/live-classes" className="text-xs font-bold text-[#1565C0]">
              Schedule
            </Link>
          </div>

          {upcomingClasses.length === 0 ? (
            <p className="text-xs text-[#5B6B82]">No upcoming live classes scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {upcomingClasses.map((cls) => (
                <div key={cls._id} className="p-3.5 rounded-xl bg-[#F8FBFE] border border-[#E1ECF8]">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-[#0B3A8C]">{(cls.course as any)?.title}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 font-bold">
                      {cls.timingLabel}
                    </span>
                  </div>
                  <div className="font-semibold text-sm text-[#0A1A33]">{cls.title}</div>
                  <div className="text-[11px] text-[#5B6B82] mt-1">
                    {formatDateTime(cls.scheduledAt)} &bull; {cls.platform} &bull; {cls.instructorName}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#D8E8F8]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-xl text-[#0A1A33] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#E39D2D]" />
              <span>Pending Assignments</span>
            </h3>
            <Link href="/learn/assignments" className="text-xs font-bold text-[#1565C0]">
              Open All
            </Link>
          </div>

          {pendingAssignments.length === 0 ? (
            <p className="text-xs text-[#5B6B82]">All current assignments submitted!</p>
          ) : (
            <div className="space-y-3">
              {pendingAssignments.map((a) => (
                <div key={a._id} className="p-3.5 rounded-xl bg-[#F8FBFE] border border-[#E1ECF8] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#0A1A33]">{a.title}</div>
                    <div className="text-[11px] text-[#5B6B82]">
                      {a.course?.title} &bull; Due {formatShortDate(a.dueDate)}
                    </div>
                  </div>
                  <Link
                    href="/learn/assignments"
                    className="px-3 py-1.5 rounded-lg bg-[#0B3A8C] text-white text-xs font-bold shrink-0"
                  >
                    Submit
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Recordings, Notifications & Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-[#D8E8F8]">
          <h3 className="font-heading font-bold text-xl text-[#0A1A33] flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-[#00A8F0]" />
            <span>Recent Recordings Watched</span>
          </h3>
          {recentRecordings.length === 0 ? (
            <p className="text-xs text-[#5B6B82]">Start watching lessons to track playback history.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {recentRecordings.map((rec) => (
                <Link
                  key={rec._id}
                  href={`/learn/courses/${rec.course?.slug || ''}?lesson=${rec.lesson?._id || ''}`}
                  className="block p-3 rounded-xl bg-[#F8FBFE] border border-[#E1ECF8] hover:border-[#00A8F0] transition-colors"
                >
                  <div className="font-bold text-[#0A1A33] line-clamp-1">{rec.lesson?.title}</div>
                  <div className="text-[#5B6B82]">{rec.course?.title}</div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#D8E8F8]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-xl text-[#0A1A33] flex items-center gap-2">
              <Bell className="w-5 h-5 text-[#1565C0]" />
              <span>Notifications</span>
            </h3>
            <Link href="/learn/notifications" className="text-xs font-bold text-[#1565C0]">
              All
            </Link>
          </div>
          {notifications.length === 0 ? (
            <p className="text-xs text-[#5B6B82]">No recent notifications.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {notifications.slice(0, 4).map((n) => (
                <div key={n._id} className={`p-3 rounded-xl border ${n.isRead ? 'bg-white border-[#E1ECF8]' : 'bg-[#EAF5FF]/60 border-[#00A8F0]/40'}`}>
                  <div className="font-bold text-[#0A1A33]">{n.title}</div>
                  <div className="text-[#5B6B82] line-clamp-2 mt-0.5">{n.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#D8E8F8]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-bold text-xl text-[#0A1A33] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#28AEB7]" />
              <span>Announcements</span>
            </h3>
            <Link href="/learn/notifications?tab=announcements" className="text-xs font-bold text-[#1565C0]">
              View All
            </Link>
          </div>
          {announcements.length === 0 ? (
            <p className="text-xs text-[#5B6B82]">No active announcements.</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {announcements.map((a) => (
                <Link
                  key={a._id}
                  href="/learn/notifications?tab=announcements"
                  className="block p-3 rounded-xl bg-[#F8FBFE] border border-[#E1ECF8] hover:border-[#28AEB7] transition-colors"
                >
                  <div className="font-bold text-[#0B3A8C]">{a.title}</div>
                  <div className="text-[#5B6B82] line-clamp-2 mt-0.5">{a.content}</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
