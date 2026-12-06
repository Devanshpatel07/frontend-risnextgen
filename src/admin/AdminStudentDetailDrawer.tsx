'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Ban,
  MailCheck,
  Bell,
  Plus,
  Trash2,
  Award,
  CreditCard,
  BookOpen,
  Calendar,
  ExternalLink,
  X
} from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { TableSkeleton } from '@/components/ui/DataStates';
import { Course, StudentDetailResponse } from '@/types/lms';
import { formatCurrencyAmount } from '@/utils/countries';
import { formatCurrencyInr, formatDateTime, formatShortDate } from '@/utils/format';

interface Props {
  studentId: string;
  onUpdated?: () => void;
  onClose?: () => void;
  isDrawer?: boolean;
}

export function AdminStudentDetailContent({ studentId, onUpdated, onClose, isDrawer }: Props) {
  const toast = useToast();
  const [detail, setDetail] = useState<StudentDetailResponse | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    'courses' | 'lessons' | 'assessments' | 'payments' | 'attendance' | 'tickets'
  >('courses');

  // Action states
  const [enrollCourseId, setEnrollCourseId] = useState('');
  const [enrollBatchId, setEnrollBatchId] = useState('batch-1');
  const [notifyTitle, setNotifyTitle] = useState('');
  const [notifyMessage, setNotifyMessage] = useState('');
  const [busyAction, setBusyAction] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const [det, crs] = await Promise.all([
        ApiService.getStudentDetail(studentId),
        ApiService.getCourses({ limit: '50' })
      ]);
      setDetail(det);
      const list: Course[] = crs.items || [];
      setCourses(list);
      if (list.length > 0 && !enrollCourseId) {
        setEnrollCourseId(list[0]._id);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load student details.');
    } finally {
      setLoading(false);
    }
  }, [studentId, enrollCourseId, toast]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (loading) {
    return <TableSkeleton rows={6} />;
  }

  if (!detail) {
    return (
      <div className="p-6 text-xs text-rose-700 bg-rose-50 rounded-xl border border-rose-200">
        Student record not found.
      </div>
    );
  }

  const { student, summary, enrollments, lessonProgress, submissions, quizAttempts, certificates, attendance, payments, supportTickets } =
    detail;
  const selectedEnrollCourse = courses.find((c) => c._id === enrollCourseId);
  const enrollBatches =
    selectedEnrollCourse?.batches && selectedEnrollCourse.batches.length > 0
      ? selectedEnrollCourse.batches
      : [
          { batchId: 'batch-1', label: 'Batch 1', startDate: '21 November 2026' },
          { batchId: 'batch-2', label: 'Batch 2', startDate: '15 December 2026' },
          { batchId: 'batch-3', label: 'Batch 3', startDate: '15 January 2027' }
        ];

  const handleToggleSuspend = async () => {
    setBusyAction(true);
    try {
      const nextSuspend = student.status !== 'suspended';
      await ApiService.suspendStudent(studentId, nextSuspend);
      toast.success(nextSuspend ? 'Student suspended.' : 'Student reactivated.');
      await loadDetail();
      onUpdated?.();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update account status.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleVerifyEmail = async () => {
    setBusyAction(true);
    try {
      await ApiService.verifyStudentEmail(studentId);
      toast.success('Student email marked as verified.');
      await loadDetail();
      onUpdated?.();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to verify email.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleManualEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollCourseId) return;
    setBusyAction(true);
    try {
      await ApiService.adminGrantEnrollment({
        studentId,
        courseId: enrollCourseId,
        batchId: enrollBatchId
      });
      toast.success('Student enrolled in course.');
      await loadDetail();
      onUpdated?.();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to enroll student.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleRemoveEnrollment = async (enrollmentId: string) => {
    if (!window.confirm('Remove this enrollment for the student?')) return;
    setBusyAction(true);
    try {
      await ApiService.adminDeleteEnrollment(enrollmentId);
      toast.success('Enrollment removed.');
      await loadDetail();
      onUpdated?.();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to remove enrollment.');
    } finally {
      setBusyAction(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifyTitle.trim() || !notifyMessage.trim()) return;
    setBusyAction(true);
    try {
      await ApiService.notifyStudent(studentId, {
        title: notifyTitle.trim(),
        message: notifyMessage.trim()
      });
      toast.success(`Notification sent to ${student.fullName}.`);
      setNotifyTitle('');
      setNotifyMessage('');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to send notification.');
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Profile */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#0A1A33]">
                {student.fullName}
              </h2>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                  student.status === 'suspended'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {student.status}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                  student.emailVerified
                    ? 'bg-blue-50 text-[#1565C0]'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {student.emailVerified ? 'Email Verified' : 'Unverified Email'}
              </span>
            </div>
            <div className="text-xs text-[#5B6B82] mt-1">
              {student.email} &bull; {student.phone || 'No phone'} &bull;{' '}
              <span className="font-mono text-[#0B3A8C] font-semibold">
                {student.studentCode || 'No ID'}
              </span>
            </div>
            <div className="text-[11px] text-[#5B6B82] mt-0.5">
              Registered {formatShortDate(student.createdAt)}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isDrawer && (
              <Link
                href={`/admin/students/${student._id}`}
                className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] text-xs font-semibold text-[#0B3A8C] hover:bg-slate-50 inline-flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Full Page</span>
              </Link>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg border border-[#E2E8F0] text-slate-500 hover:text-slate-900 cursor-pointer"
                aria-label="Close drawer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[#5B6B82]">Courses Purchased</div>
            <div className="font-heading font-bold text-lg text-[#0A1A33]">{summary.coursesCount}</div>
          </div>
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[#5B6B82]">Overall Progress</div>
            <div className="font-heading font-bold text-lg text-[#0B3A8C]">{summary.overallProgress}%</div>
          </div>
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[#5B6B82]">Total Paid</div>
            <div className="font-heading font-bold text-lg text-emerald-700">
              {formatCurrencyInr(summary.totalPaid)}
            </div>
          </div>
          <div className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[#5B6B82]">Certificates</div>
            <div className="font-heading font-bold text-lg text-[#0A1A33]">
              {summary.certificatesCount}
            </div>
          </div>
        </div>

        {/* Quick Admin Actions */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0]">
          {!student.emailVerified && (
            <button
              type="button"
              disabled={busyAction}
              onClick={handleVerifyEmail}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-emerald-700 cursor-pointer"
            >
              <MailCheck className="w-3.5 h-3.5" />
              <span>Verify Email</span>
            </button>
          )}
          <button
            type="button"
            disabled={busyAction}
            onClick={handleToggleSuspend}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
              student.status === 'suspended'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-rose-700 border border-rose-200'
            }`}
          >
            {student.status === 'suspended' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Ban className="w-3.5 h-3.5" />
            )}
            <span>{student.status === 'suspended' ? 'Reactivate Student' : 'Suspend Student'}</span>
          </button>
        </div>
      </div>

      {/* Manual Enrollment & Direct Notification Side-by-Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <form
          onSubmit={handleManualEnroll}
          className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2.5 text-xs"
        >
          <div className="font-heading font-bold text-sm text-[#0A1A33] flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-[#0B3A8C]" />
            <span>Manually Enroll Student in Course</span>
          </div>
          <select
            value={enrollCourseId}
            onChange={(e) => setEnrollCourseId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
          <select
            value={enrollBatchId}
            onChange={(e) => setEnrollBatchId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            {enrollBatches.map((b) => (
              <option key={b.batchId} value={b.batchId}>
                {b.label} — {b.startDate}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busyAction}
            className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold hover:bg-[#1565C0] cursor-pointer"
          >
            Grant Course Access
          </button>
        </form>

        <form
          onSubmit={handleSendNotification}
          className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2.5 text-xs"
        >
          <div className="font-heading font-bold text-sm text-[#0A1A33] flex items-center gap-1.5">
            <Bell className="w-4 h-4 text-[#1565C0]" />
            <span>Send Direct Notification</span>
          </div>
          <input
            type="text"
            required
            placeholder="Notification title..."
            value={notifyTitle}
            onChange={(e) => setNotifyTitle(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <textarea
            rows={2}
            required
            placeholder="Write message to student..."
            value={notifyMessage}
            onChange={(e) => setNotifyMessage(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <button
            type="submit"
            disabled={busyAction}
            className="px-4 py-2 rounded-lg bg-[#1565C0] text-white font-semibold hover:bg-[#0B3A8C] cursor-pointer"
          >
            Send Notification
          </button>
        </form>
      </div>

      {/* 360-Degree Activity Tabs */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden">
        <div className="flex overflow-x-auto border-b border-[#E2E8F0] px-2 pt-2 gap-1 text-xs font-semibold">
          {[
            { id: 'courses', label: `Courses (${enrollments.length})` },
            { id: 'lessons', label: `Lessons (${lessonProgress.length})` },
            { id: 'assessments', label: `Grades & Quizzes (${submissions.length + quizAttempts.length})` },
            { id: 'payments', label: `Payments (${payments.length})` },
            { id: 'attendance', label: `Attendance & Certs (${attendance.length + certificates.length})` },
            { id: 'tickets', label: `Tickets (${supportTickets.length})` }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3 py-2 whitespace-nowrap rounded-t-lg border-b-2 transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'border-[#0B3A8C] text-[#0B3A8C] bg-slate-50'
                  : 'border-transparent text-[#5B6B82] hover:text-[#0A1A33]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 text-xs">
          {activeTab === 'courses' && (
            <div className="space-y-3">
              {enrollments.length === 0 ? (
                <p className="text-[#5B6B82] py-4">No enrolled courses yet.</p>
              ) : (
                enrollments.map((e: any) => (
                  <div
                    key={e._id}
                    className="p-3.5 rounded-lg border border-[#E2E8F0] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-[#0B3A8C]" />
                        <span className="font-bold text-[#0A1A33]">{e.course?.title || 'Course'}</span>
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0B3A8C] text-[11px] font-semibold">
                          {e.batchLabel} ({e.batchDate})
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-3 text-[11px] text-[#5B6B82]">
                        <span>Payment: {e.payment?.status || e.paymentOption || 'active'}</span>
                        {e.payment?.amount !== undefined && (
                          <span>Amount: {formatCurrencyInr(e.payment.amount)}</span>
                        )}
                        <span>Enrolled: {formatShortDate(e.enrolledAt)}</span>
                      </div>
                      <div className="flex items-center gap-2 pt-1 max-w-xs">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#0B3A8C] rounded-full"
                            style={{ width: `${e.progressPercent || 0}%` }}
                          />
                        </div>
                        <span className="font-semibold text-[#0B3A8C]">{e.progressPercent || 0}%</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {e.course?._id && (
                        <Link
                          href={`/admin/courses/${e.course._id}`}
                          className="px-2.5 py-1.5 rounded border border-[#E2E8F0] font-semibold text-[#0B3A8C] hover:bg-slate-50"
                        >
                          Course
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveEnrollment(e._id)}
                        className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove enrollment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'lessons' && (
            <div className="overflow-x-auto">
              {lessonProgress.length === 0 ? (
                <p className="text-[#5B6B82] py-4">No lesson watch activity yet.</p>
              ) : (
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[#5B6B82] uppercase text-[11px]">
                    <tr>
                      <th className="py-2 px-3">Lesson</th>
                      <th className="py-2 px-3">Course</th>
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">Last Watched</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {lessonProgress.map((lp) => (
                      <tr key={lp._id}>
                        <td className="py-2 px-3 font-semibold text-[#0A1A33]">
                          {lp.lesson?.title || 'Lesson'}
                        </td>
                        <td className="py-2 px-3 text-[#5B6B82]">{lp.course?.title}</td>
                        <td className="py-2 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              lp.isCompleted
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {lp.isCompleted ? 'Completed' : 'In Progress'}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-[#5B6B82]">
                          {formatDateTime(lp.lastWatchedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {activeTab === 'assessments' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-[#0A1A33] mb-2">Assignment Submissions</h4>
                {submissions.length === 0 ? (
                  <p className="text-[#5B6B82]">No assignment submissions yet.</p>
                ) : (
                  <div className="space-y-2">
                    {submissions.map((s) => (
                      <div key={s._id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between gap-3">
                        <div>
                          <div className="font-semibold text-[#0A1A33]">{s.assignment?.title}</div>
                          <div className="text-[#5B6B82]">{s.course?.title}</div>
                          {s.feedback && <div className="text-[11px] text-[#0B3A8C] mt-1">Feedback: {s.feedback}</div>}
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-bold text-[#0B3A8C]">
                            {s.score !== undefined ? `${s.score}/${s.assignment?.maxScore || 100}` : s.status}
                          </span>
                          <div className="text-[11px] text-[#5B6B82]">{formatShortDate(s.submittedAt)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-bold text-[#0A1A33] mb-2">Quiz Scores</h4>
                {quizAttempts.length === 0 ? (
                  <p className="text-[#5B6B82]">No quiz attempts recorded.</p>
                ) : (
                  <div className="space-y-2">
                    {quizAttempts.map((q) => (
                      <div key={q._id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between gap-3">
                        <div>
                          <div className="font-semibold text-[#0A1A33]">{q.quiz?.title}</div>
                          <div className="text-[#5B6B82]">{q.course?.title}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded font-bold ${
                              q.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {q.percentage}% ({q.score}/{q.totalPoints})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'payments' && (
            <div className="space-y-2">
              {payments.length === 0 ? (
                <p className="text-[#5B6B82] py-4">No payments found.</p>
              ) : (
                payments.map((p) => (
                  <div
                    key={p._id}
                    className="p-3 rounded-lg border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-mono font-bold text-[#0B3A8C] flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>{p.receiptCode}</span>
                      </div>
                      <div className="font-semibold text-[#0A1A33]">{p.course?.title}</div>
                      <div className="text-[11px] text-[#5B6B82]">
                        {p.batchLabel} &bull; {p.paymentMode.toUpperCase()} &bull; {formatDateTime(p.paidAt || p.createdAt)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-sm text-[#0A1A33]">
                        {formatCurrencyAmount(p.amount, p.currency || 'INR')}
                      </div>
                      {p.currency && p.currency !== 'INR' && p.baseAmountInr ? (
                        <div className="text-[10px] text-[#5B6B82]">
                          ({formatCurrencyInr(p.baseAmountInr)})
                        </div>
                      ) : null}
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                          p.status === 'paid' || p.status === 'captured'
                            ? 'bg-emerald-50 text-emerald-700'
                            : p.status === 'failed'
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {p.status === 'captured' ? 'paid' : p.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-[#0A1A33] mb-2">Issued Certificates</h4>
                {certificates.length === 0 ? (
                  <p className="text-[#5B6B82]">No certificates issued.</p>
                ) : (
                  <div className="space-y-2">
                    {certificates.map((c: any) => (
                      <div key={c._id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-amber-600" />
                          <div>
                            <div className="font-semibold text-[#0A1A33]">{c.courseTitle}</div>
                            <div className="font-mono text-[11px] text-[#0B3A8C]">{c.certificateCode}</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold h-fit">
                          {c.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 className="font-bold text-[#0A1A33] mb-2">Live Session Attendance</h4>
                {attendance.length === 0 ? (
                  <p className="text-[#5B6B82]">No attendance logs recorded.</p>
                ) : (
                  <div className="space-y-2">
                    {attendance.map((a) => (
                      <div key={a._id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between gap-2">
                        <div>
                          <div className="font-semibold text-[#0A1A33] flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#1565C0]" />
                            <span>{a.liveSession?.title || 'Live Session'}</span>
                          </div>
                          <div className="text-[11px] text-[#5B6B82]">{a.course?.title}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[#0A1A33] font-semibold uppercase h-fit">
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="space-y-2">
              {supportTickets.length === 0 ? (
                <p className="text-[#5B6B82] py-4">No support tickets filed by this student.</p>
              ) : (
                supportTickets.map((t) => (
                  <div key={t._id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between gap-3">
                    <div>
                      <div className="font-semibold text-[#0A1A33]">
                        {t.ticketCode}: {t.subject}
                      </div>
                      <div className="text-[11px] text-[#5B6B82]">{formatDateTime(t.createdAt)}</div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0B3A8C] font-semibold uppercase h-fit">
                      {t.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
