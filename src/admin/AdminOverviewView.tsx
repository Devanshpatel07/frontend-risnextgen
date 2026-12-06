'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  UserCheck,
  BookOpen,
  ClipboardCheck,
  Award,
  TrendingUp,
  Activity,
  ArrowRight
} from 'lucide-react';
import { CardGridSkeleton } from '@/components/ui/DataStates';
import { ApiService } from '@/services/api';
import { formatCurrencyInr, formatDateTime, formatShortDate } from '@/utils/format';

export function AdminOverviewView() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    ApiService.getAdminAnalytics()
      .then((an) => setAnalytics(an))
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-7 w-64 bg-slate-200 rounded animate-pulse mb-2" />
          <div className="h-4 w-80 bg-slate-100 rounded animate-pulse" />
        </div>
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  const ov = analytics?.overview || {};
  const charts = analytics?.charts || {};
  const coursePopularity: any[] = charts.coursePopularity || [];
  const batchDistribution: any[] = charts.batchDistribution || [];
  const enrollmentTrend: any[] = charts.enrollmentTrend || [];
  const maxEnroll = Math.max(1, ...coursePopularity.map((c) => c.enrolledCount || 0));
  const maxTrend = Math.max(1, ...enrollmentTrend.map((t) => t.enrollments || 0));

  const kpis = [
    {
      label: 'Total Students',
      value: ov.totalStudents ?? 0,
      sub: `${ov.activeStudents ?? 0} active • ${ov.suspendedStudents ?? 0} suspended`,
      href: '/admin/students',
      icon: Users,
      color: 'text-[#0B3A8C] bg-[#EAF5FF]'
    },
    {
      label: 'Courses Catalog',
      value: `${ov.publishedCourses ?? 0} / ${ov.totalCourses ?? 0}`,
      sub: 'Published vs total courses',
      href: '/admin/courses',
      icon: BookOpen,
      color: 'text-[#1565C0] bg-blue-50'
    },
    {
      label: 'Active Enrolments',
      value: ov.totalEnrollments ?? 0,
      sub: `${ov.courseCompletionRate ?? 0}% avg completion`,
      href: '/admin/students',
      icon: ClipboardCheck,
      color: 'text-teal-700 bg-teal-50'
    },
    {
      label: 'Verified Revenue (INR)',
      value: formatCurrencyInr(ov.capturedRevenue ?? 0),
      sub: `${ov.certificatesIssued ?? 0} certs • ${ov.openTicketsCount ?? 0} open tickets`,
      href: '/admin/payments',
      icon: Award,
      color: 'text-amber-700 bg-amber-50'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">
            Platform Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#5B6B82]">
            Live enrollment, INR revenue, and student engagement metrics.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/courses"
            className="px-3.5 py-2 rounded-lg bg-[#0B3A8C] text-white text-xs font-semibold hover:bg-[#1565C0] transition-colors inline-flex items-center gap-1.5"
          >
            <span>Open Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            href="/admin/students"
            className="px-3.5 py-2 rounded-lg bg-white border border-[#E2E8F0] text-[#0A1A33] text-xs font-semibold hover:bg-slate-50 transition-colors"
          >
            Manage Students
          </Link>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
          {errorMsg}
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="bg-white rounded-xl p-4 sm:p-5 border border-[#E2E8F0] hover:border-[#00A8F0] transition-colors group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#5B6B82]">{item.label}</div>
                  <div className="font-heading font-bold text-2xl text-[#0A1A33] mt-1 truncate">
                    {item.value}
                  </div>
                  <div className="text-[11px] text-[#5B6B82] mt-1 truncate">{item.sub}</div>
                </div>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Course Analytics & Enrollment Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-bold text-lg text-[#0A1A33] flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#1565C0]" />
              <span>Course Enrolment &amp; Completion</span>
            </h2>
            <Link href="/admin/courses" className="text-xs font-semibold text-[#1565C0] hover:underline">
              All Courses
            </Link>
          </div>
          {coursePopularity.length === 0 ? (
            <p className="text-xs text-[#5B6B82] py-6">No enrolment telemetry recorded yet.</p>
          ) : (
            <div className="space-y-3.5">
              {coursePopularity.map((c) => {
                const widthPct = Math.round(((c.enrolledCount || 0) / maxEnroll) * 100);
                return (
                  <Link
                    key={c.courseId}
                    href={`/admin/courses/${c.courseId}`}
                    className="block space-y-1.5 hover:bg-slate-50 p-1.5 -mx-1.5 rounded-lg transition-colors"
                  >
                    <div className="flex justify-between gap-3 text-xs font-semibold">
                      <span className="text-[#0A1A33] truncate">{c.title}</span>
                      <span className="text-[#0B3A8C] shrink-0">
                        {c.enrolledCount} ({c.avgProgress}%)
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#EAF5FF] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1565C0]"
                        style={{ width: `${Math.max(4, widthPct)}%` }}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] space-y-5">
          <div>
            <h2 className="font-heading font-bold text-lg text-[#0A1A33] flex items-center gap-2 mb-3">
              <BookOpen className="w-4 h-4 text-teal-600" />
              <span>Monthly Enrolment Velocity</span>
            </h2>
            {enrollmentTrend.length === 0 ? (
              <p className="text-xs text-[#5B6B82] py-4">No monthly data yet.</p>
            ) : (
              <div className="flex items-end gap-3 h-32 pt-3 border-b border-[#E2E8F0] overflow-x-auto">
                {enrollmentTrend.map((t) => {
                  const heightPct = Math.max(18, Math.round((t.enrollments / maxTrend) * 100));
                  return (
                    <div
                      key={t.period}
                      className="flex-1 min-w-[44px] flex flex-col items-center justify-end h-full"
                    >
                      <span className="text-[11px] font-bold text-[#0B3A8C] mb-1">
                        {t.enrollments}
                      </span>
                      <div
                        className="w-full max-w-[36px] rounded-t-lg bg-[#0B3A8C]"
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-[10px] text-[#5B6B82] mt-1 font-mono">{t.period}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-heading font-bold text-base text-[#0A1A33] mb-2.5">
              Cohort Batch Distribution
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {batchDistribution.map((b) => (
                <div
                  key={b.batchId}
                  className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]"
                >
                  <div className="text-[11px] font-bold text-[#0B3A8C]">{b.batchLabel}</div>
                  <div className="font-heading font-bold text-lg text-[#0A1A33]">
                    {b.students} Learners
                  </div>
                  <div className="text-[11px] text-[#5B6B82] truncate">{b.batchDate}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Registrations & Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-bold text-lg text-[#0A1A33] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#0B3A8C]" />
              <span>Recent Student Registrations</span>
            </h3>
            <Link href="/admin/students" className="text-xs font-semibold text-[#1565C0] hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {(analytics?.recentRegistrations || []).map((stu: any) => (
              <Link
                key={stu._id}
                href={`/admin/students/${stu._id}`}
                className="py-2.5 flex items-center justify-between gap-3 text-xs hover:bg-slate-50 px-1.5 -mx-1.5 rounded-lg"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-[#0A1A33] truncate">{stu.fullName}</div>
                  <div className="text-[#5B6B82] truncate">{stu.email}</div>
                </div>
                <div className="text-right shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      stu.status === 'suspended'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-[#EAF5FF] text-[#0B3A8C]'
                    }`}
                  >
                    {stu.status}
                  </span>
                  <div className="text-[11px] text-[#5B6B82] mt-0.5">
                    {formatShortDate(stu.createdAt)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0]">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-heading font-bold text-lg text-[#0A1A33] flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-600" />
              <span>Recent Platform Activities</span>
            </h3>
            <Link href="/admin/audit-logs" className="text-xs font-semibold text-[#1565C0] hover:underline">
              Audit Logs
            </Link>
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {(analytics?.recentActivities || []).slice(0, 6).map((act: any) => (
              <div
                key={act._id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs"
              >
                <div className="min-w-0 truncate">
                  <span className="font-mono font-bold text-[#0B3A8C] mr-2">{act.action}</span>
                  <span className="text-[#5B6B82]">{act.actorEmail}</span>
                </div>
                <span className="text-[11px] text-[#5B6B82] shrink-0">
                  {formatDateTime(act.createdAt)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
