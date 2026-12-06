'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Trash2,
  ShieldCheck,
  KeyRound,
  Save,
  AlertCircle,
  CheckCircle2,
  Pencil,
  Pin,
  Eye,
  EyeOff,
  X
} from 'lucide-react';
import { ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { formatCurrencyAmount } from '@/utils/countries';
import { formatCurrencyInr, formatDateTime } from '@/utils/format';

export function AdminPaymentsView() {
  const [payments, setPayments] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = useCallback(() => {
    ApiService.listPayments(statusFilter === 'all' ? undefined : statusFilter)
      .then((r) => setPayments(r.items || []))
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load payments.'));
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const visiblePayments = payments.filter((p) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return (
      String(p.receiptCode || '').toLowerCase().includes(q) ||
      String(p.studentName || '').toLowerCase().includes(q) ||
      String(p.studentEmail || '').toLowerCase().includes(q) ||
      String(p.courseTitle || '').toLowerCase().includes(q) ||
      String(p.razorpayOrderId || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">
          Payments &amp; Invoices
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6B82]">
          INR Razorpay orders, verified payment receipts, and manual status overrides.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-3 flex flex-col sm:flex-row gap-2.5 text-xs">
        <input
          type="text"
          placeholder="Search receipt code, student email, course, or order ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0]"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white font-semibold"
        >
          <option value="all">Status: All</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">
          {successMsg}
        </div>
      )}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[740px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Receipt &amp; Order</th>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Course &amp; Batch</th>
              <th className="py-3 px-4">Amount (INR)</th>
              <th className="py-3 px-4">Mode / Date</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {visiblePayments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#5B6B82]">
                  No payment records match the current filter.
                </td>
              </tr>
            ) : (
              visiblePayments.map((p) => (
                <tr key={p._id}>
                  <td className="py-3 px-4">
                    <div className="font-mono font-bold text-[#0B3A8C]">{p.receiptCode}</div>
                    {p.razorpayOrderId && (
                      <div className="font-mono text-[10px] text-[#5B6B82]">{p.razorpayOrderId}</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0A1A33]">{p.studentName}</div>
                    <div className="text-[#5B6B82]">{p.studentEmail}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0A1A33]">{p.courseTitle}</div>
                    <div className="text-[#5B6B82]">
                      {p.batchLabel}: {p.batchDate}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-700">
                    <div>{formatCurrencyAmount(p.amount, p.currency || 'INR')}</div>
                    {p.currency && p.currency !== 'INR' && p.baseAmountInr ? (
                      <div className="text-[10px] font-normal text-[#5B6B82]">
                        {formatCurrencyInr(p.baseAmountInr)} base
                      </div>
                    ) : null}
                  </td>
                  <td className="py-3 px-4">
                    <div className="uppercase font-semibold">{p.paymentMode}</div>
                    <div className="text-[11px] text-[#5B6B82]">
                      {formatDateTime(p.paidAt || p.createdAt)}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      value={p.status === 'captured' ? 'paid' : p.status}
                      onChange={async (e) => {
                        setErrorMsg('');
                        setSuccessMsg('');
                        try {
                          await ApiService.updatePaymentStatus(p._id, e.target.value);
                          setSuccessMsg(`Updated invoice ${p.receiptCode} to ${e.target.value}.`);
                          loadData();
                        } catch (err) {
                          setErrorMsg(
                            (err as Error).message || 'Failed to update payment status.'
                          );
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white font-semibold"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminCommunicationsView() {
  const [tab, setTab] = useState<'announcements' | 'notifications'>('announcements');
  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 border-b border-[#E2E8F0] pb-2 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab('announcements')}
          className={`px-3.5 py-2 rounded-lg cursor-pointer ${
            tab === 'announcements'
              ? 'bg-[#0B3A8C] text-white'
              : 'bg-white border border-[#E2E8F0] text-[#5B6B82]'
          }`}
        >
          Platform Announcements
        </button>
        <button
          type="button"
          onClick={() => setTab('notifications')}
          className={`px-3.5 py-2 rounded-lg cursor-pointer ${
            tab === 'notifications'
              ? 'bg-[#0B3A8C] text-white'
              : 'bg-white border border-[#E2E8F0] text-[#5B6B82]'
          }`}
        >
          Targeted &amp; Broadcast Notifications
        </button>
      </div>
      <AdminAnnouncementsNotificationsView mode={tab} />
    </div>
  );
}

export function AdminAnnouncementsNotificationsView({ mode }: { mode: 'announcements' | 'notifications' }) {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<'info' | 'important' | 'urgent'>('important');
  const [audience, setAudience] = useState<'all' | 'course'>('all');
  const [targetCourseId, setTargetCourseId] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  const [recipientTarget, setRecipientTarget] = useState('all');
  const [notifType, setNotifType] = useState('system');
  const [actionUrl, setActionUrl] = useState('/learn');

  const [submitting, setSubmitting] = useState(false);
  const [sentNotice, setSentNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadData = useCallback(() => {
    Promise.all([
      ApiService.listAnnouncements(),
      ApiService.getCourses({ limit: '100', includeUnpublished: 'true' }),
      ApiService.listStudents({ limit: '100' })
    ])
      .then(([ann, crs, stu]) => {
        setAnnouncements(ann.items || []);
        const cList = crs.items || [];
        setCourses(cList);
        setStudents(stu.items || []);
        if (cList.length > 0 && !targetCourseId) {
          setTargetCourseId(cList[0]._id);
        }
      })
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load communications data.'));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const resetAnnouncementForm = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setPriority('important');
    setAudience('all');
    setIsPinned(false);
    setIsPublished(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSentNotice('');

    if (title.trim().length < 2) {
      setErrorMsg('Title must be at least 2 characters.');
      return;
    }
    if (content.trim().length < 3) {
      setErrorMsg('Message content must be at least 3 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'announcements') {
        const payload: Record<string, unknown> = {
          title: title.trim(),
          content: content.trim(),
          priority,
          audience,
          course: audience === 'course' && targetCourseId ? targetCourseId : undefined,
          isPinned,
          isPublished
        };
        if (editingId) {
          await ApiService.updateAnnouncement(editingId, payload);
          setSentNotice(`Updated announcement "${payload.title}".`);
        } else {
          await ApiService.createAnnouncement(payload);
          setSentNotice(
            isPublished
              ? 'Announcement published and pushed to active student notifications.'
              : 'Announcement saved as draft.'
          );
        }
        resetAnnouncementForm();
        loadData();
      } else {
        const res = await ApiService.broadcastNotification({
          recipientId: recipientTarget,
          title: title.trim(),
          message: content.trim(),
          type: notifType,
          actionUrl
        });
        setSentNotice(`Notification dispatched to ${res.count || 0} student account(s).`);
        setTitle('');
        setContent('');
      }
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to save announcement or notification.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">
        {mode === 'announcements' ? 'Announcements' : 'Broadcast Notifications'}
      </h1>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {sentNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{sentNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white rounded-xl p-5 border border-[#E2E8F0] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-bold text-xl text-[#0A1A33]">
              {mode === 'announcements'
                ? editingId
                  ? 'Edit Announcement'
                  : 'Post Platform Announcement'
                : 'Dispatch Student Notification'}
            </h2>
            {editingId && (
              <button type="button" onClick={resetAnnouncementForm} className="text-xs font-bold text-[#5B6B82] flex items-center gap-1 cursor-pointer">
                <X className="w-3.5 h-3.5" /> Cancel
              </button>
            )}
          </div>

          <input
            type="text"
            required
            minLength={2}
            placeholder="Title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs"
          />

          {mode === 'announcements' ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'info' | 'important' | 'urgent')}
                  className="px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
                >
                  <option value="info">Priority: Info</option>
                  <option value="important">Priority: Important</option>
                  <option value="urgent">Priority: Urgent</option>
                </select>
                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as 'all' | 'course')}
                  className="px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
                >
                  <option value="all">Audience: All Students</option>
                  <option value="course">Specific Course Cohort</option>
                </select>
              </div>

              {audience === 'course' && (
                <select
                  value={targetCourseId}
                  onChange={(e) => setTargetCourseId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>{c.title}</option>
                  ))}
                </select>
              )}

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                  />
                  <span>Publish Immediately</span>
                </label>
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPinned}
                    onChange={(e) => setIsPinned(e.target.checked)}
                  />
                  <span>Pin to Student Dashboard</span>
                </label>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#5B6B82] mb-1">
                  Target Audience
                </label>
                <select
                  value={recipientTarget}
                  onChange={(e) => setRecipientTarget(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
                >
                  <option value="all">All Active Students ({students.length})</option>
                  {courses.map((c) => (
                    <option key={c._id} value={`course:${c._id}`}>
                      Cohort Enrolled in: {c.title}
                    </option>
                  ))}
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>
                      Student: {s.fullName} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={notifType}
                  onChange={(e) => setNotifType(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
                >
                  <option value="system">System Alert</option>
                  <option value="announcement">Announcement</option>
                  <option value="live_class">Live Class</option>
                  <option value="assignment">Assignment</option>
                  <option value="quiz">Quiz</option>
                </select>
                <select
                  value={actionUrl}
                  onChange={(e) => setActionUrl(e.target.value)}
                  className="px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs bg-white"
                >
                  <option value="/learn">Action Link: /learn</option>
                  <option value="/learn/courses">Action Link: /learn/courses</option>
                  <option value="/learn/live-classes">Action Link: /learn/live-classes</option>
                  <option value="/learn/assignments">Action Link: /learn/assignments</option>
                  <option value="/learn/quizzes">Action Link: /learn/quizzes</option>
                </select>
              </div>
            </>
          )}

          <textarea
            rows={4}
            required
            minLength={3}
            placeholder="Message body * (min 3 characters)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {submitting
              ? 'Sending...'
              : mode === 'announcements'
                ? editingId
                  ? 'Save Announcement'
                  : isPublished
                    ? 'Publish Announcement'
                    : 'Save Draft Announcement'
                : 'Send Notification'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-xl border border-[#E2E8F0] divide-y divide-[#E2E8F0]">
          <div className="p-4 bg-[#F8FAFC] rounded-t-xl text-xs font-bold text-[#0B3A8C] uppercase">
            Published &amp; Draft Announcements ({announcements.length})
          </div>
          {announcements.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5B6B82]">No announcements posted yet.</div>
          ) : (
            announcements.map((a) => (
              <div key={a._id} className="p-4 flex items-start justify-between text-xs gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-sm text-[#0A1A33]">{a.title}</span>
                    <span className="px-2 py-0.5 rounded bg-[#EAF5FF] text-[#0B3A8C] font-bold uppercase text-[10px]">
                      {a.priority || 'info'}
                    </span>
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${a.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                      {a.isPublished ? 'Published' : 'Draft'}
                    </span>
                    {a.isPinned && (
                      <span className="px-2 py-0.5 rounded bg-[#FEF5E4] text-[#B45309] font-bold text-[10px] inline-flex items-center gap-1">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    )}
                    {a.audience === 'course' && a.course?.title && (
                      <span className="text-[11px] font-semibold text-[#5B6B82]">
                        &bull; {a.course.title}
                      </span>
                    )}
                  </div>
                  <p className="text-[#5B6B82]">{a.content}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={async () => {
                      setErrorMsg('');
                      try {
                        await ApiService.updateAnnouncement(a._id, { isPublished: !a.isPublished });
                        setSentNotice(
                          a.isPublished ? `Moved "${a.title}" to Draft.` : `Published "${a.title}".`
                        );
                        loadData();
                      } catch (err) {
                        setErrorMsg((err as Error).message || 'Failed to toggle announcement status.');
                      }
                    }}
                    title={a.isPublished ? 'Unpublish' : 'Publish'}
                    className="p-2 text-[#0B3A8C] hover:bg-[#EAF5FF] rounded-lg cursor-pointer"
                  >
                    {a.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(a._id);
                      setTitle(a.title || '');
                      setContent(a.content || '');
                      setPriority(a.priority || 'important');
                      setAudience(a.audience === 'course' ? 'course' : 'all');
                      setTargetCourseId(a.course?._id || a.course || courses[0]?._id || '');
                      setIsPinned(Boolean(a.isPinned));
                      setIsPublished(a.isPublished !== false);
                    }}
                    className="p-2 text-[#0B3A8C] hover:bg-[#EAF5FF] rounded-lg cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      setErrorMsg('');
                      try {
                        await ApiService.deleteAnnouncement(a._id);
                        setSentNotice(`Deleted "${a.title}".`);
                        loadData();
                      } catch (err) {
                        setErrorMsg((err as Error).message || 'Failed to delete announcement.');
                      }
                    }}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminReportsView() {
  const [reports, setReports] = useState<any>(null);

  useEffect(() => {
    ApiService.getAdminReports().then((res) => setReports(res)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">Platform Analytics Reports</h1>
      <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] overflow-x-auto">
        <h2 className="font-heading font-bold text-lg text-[#0A1A33] mb-4">Course Completion &amp; Engagement Report</h2>
        <table className="w-full text-left text-xs min-w-[600px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Course</th>
              <th className="py-3 px-4">Category</th>
              <th className="py-3 px-4">Enrolled</th>
              <th className="py-3 px-4">Completed</th>
              <th className="py-3 px-4">Avg Progress</th>
              <th className="py-3 px-4">Total Learning Hrs</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E1ECF8]">
            {(reports?.courseReport || []).map((row: any) => (
              <tr key={row._id}>
                <td className="py-3 px-4 font-bold text-[#0A1A33]">{row.courseTitle}</td>
                <td className="py-3 px-4">{row.categoryName}</td>
                <td className="py-3 px-4 font-bold">{row.totalStudents}</td>
                <td className="py-3 px-4">{row.completedStudents}</td>
                <td className="py-3 px-4 text-[#0B3A8C] font-bold">{row.avgProgress}%</td>
                <td className="py-3 px-4">{row.totalHours} hrs</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminTicketsView() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [replyDraft, setReplyDraft] = useState<Record<string, string>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = useCallback(() => {
    ApiService.listTickets()
      .then((r) => setTickets(r.items || []))
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load support tickets.'));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Support Tickets &amp; Callbacks</h1>
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">{errorMsg}</div>
      )}
      {successMsg && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-700">{successMsg}</div>
      )}
      <div className="space-y-4">
        {tickets.map((t) => (
          <div key={t._id} className="bg-white rounded-xl p-5 border border-[#E2E8F0] space-y-3 text-xs">
            <div className="flex flex-wrap justify-between gap-2">
              <div>
                <span className="font-mono font-bold text-[#0B3A8C] mr-2">{t.ticketCode}</span>
                <strong className="text-sm text-[#0A1A33]">{t.subject}</strong>
                <div className="text-[#5B6B82]">From: {t.requesterName} ({t.requesterEmail} {t.requesterPhone || ''})</div>
              </div>
              <select
                value={t.status}
                onChange={async (e) => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  try {
                    await ApiService.replyToTicket(t._id, { status: e.target.value, message: '' });
                    setSuccessMsg(`Updated ticket ${t.ticketCode} status to ${e.target.value}.`);
                    loadData();
                  } catch (err) {
                    setErrorMsg((err as Error).message || 'Failed to update ticket status.');
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-[#D8E8F8] bg-white font-bold"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="space-y-1.5">
              {t.messages.map((m: any, i: number) => (
                <div key={i} className="p-2.5 rounded-xl bg-[#F8FBFE] border border-[#E1ECF8]">
                  <strong>{m.senderName}:</strong> {m.body}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Write reply to student..."
                value={replyDraft[t._id] || ''}
                onChange={(e) => setReplyDraft((p) => ({ ...p, [t._id]: e.target.value }))}
                className="flex-1 px-3 py-2 rounded-xl border border-[#D8E8F8]"
              />
              <button
                type="button"
                onClick={async () => {
                  const text = replyDraft[t._id];
                  if (!text?.trim()) return;
                  setErrorMsg('');
                  setSuccessMsg('');
                  try {
                    await ApiService.replyToTicket(t._id, { message: text, status: 'in_progress' });
                    setReplyDraft((p) => ({ ...p, [t._id]: '' }));
                    setSuccessMsg(`Replied to ${t.ticketCode} and notified requester.`);
                    loadData();
                  } catch (err) {
                    setErrorMsg((err as Error).message || 'Failed to send reply.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-[#0B3A8C] text-white font-bold cursor-pointer"
              >
                Reply
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminSettingsView() {
  const [settings, setSettings] = useState<any>(null);
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [newMentor, setNewMentor] = useState({
    fullName: '',
    roleTitle: '',
    pedigree: '',
    education: '',
    bio: '',
    avatarUrl: '',
    skillsText: ''
  });

  useEffect(() => {
    ApiService.getAdminSettings()
      .then((r) => setSettings(r.settings))
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load settings.'));
  }, []);

  if (!settings) {
    return (
      <div className="text-sm text-[#5B6B82]">
        {errorMsg || 'Loading website settings...'}
      </div>
    );
  }

  const publicMentors: any[] = settings.publicMentors || [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedMsg('');
    try {
      await ApiService.updateAdminSettings(settings);
      setSavedMsg('Website settings & public mentors saved.');
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to save settings.');
    }
  };

  const handleAddMentor = () => {
    if (!newMentor.fullName.trim() || !newMentor.roleTitle.trim()) {
      setErrorMsg('Mentor name and role title are required.');
      return;
    }
    const created = {
      fullName: newMentor.fullName.trim(),
      roleTitle: newMentor.roleTitle.trim(),
      pedigree: newMentor.pedigree.trim() || 'Industry Practitioner',
      education: newMentor.education.trim(),
      bio: newMentor.bio.trim() || 'Senior practitioner & cohort mentor at RIS NextGen.',
      avatarUrl: newMentor.avatarUrl.trim(),
      skills: newMentor.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      experienceYears: 10,
      isFeatured: true
    };
    setSettings({ ...settings, publicMentors: [...publicMentors, created] });
    setNewMentor({
      fullName: '',
      roleTitle: '',
      pedigree: '',
      education: '',
      bio: '',
      avatarUrl: '',
      skillsText: ''
    });
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">
          Website &amp; Platform Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6B82]">
          Manage branding, checkout switches, and the public Mentors showcase displayed on the homepage and /mentors page.
        </p>
      </div>
      {errorMsg && <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">{errorMsg}</div>}
      {savedMsg && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">{savedMsg}</div>}
      <form onSubmit={handleSave} className="space-y-6 text-xs">
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] space-y-4">
          <div className="font-heading font-bold text-base text-[#0A1A33]">
            General Configuration &amp; Feature Flags
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="font-semibold text-[#0A1A33] block mb-1">Site Name</label>
              <input type="text" value={settings.siteName} onChange={(e) => setSettings({ ...settings, siteName: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]" />
            </div>
            <div>
              <label className="font-semibold text-[#0A1A33] block mb-1">Live Class Timing</label>
              <input type="text" value={settings.liveSessionTime} onChange={(e) => setSettings({ ...settings, liveSessionTime: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]" />
            </div>
            <div>
              <label className="font-semibold text-[#0A1A33] block mb-1">Location Display</label>
              <input type="text" value={settings.location} onChange={(e) => setSettings({ ...settings, location: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]" />
            </div>
            <div>
              <label className="font-semibold text-[#0A1A33] block mb-1">Support Email</label>
              <input type="email" value={settings.supportEmail} onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]" />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.features?.enableSelfRegistration)}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    features: { ...settings.features, enableSelfRegistration: e.target.checked }
                  })
                }
              />
              <span>Allow Self-Service Student Registration (/register)</span>
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.features?.enableRazorpayPayments)}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    features: { ...settings.features, enableRazorpayPayments: e.target.checked }
                  })
                }
              />
              <span>Enable Razorpay Checkout Integration</span>
            </label>
          </div>
        </div>

        {/* Public Website Mentors Showcase List */}
        <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] space-y-4">
          <div className="font-heading font-bold text-base text-[#0A1A33]">
            Public Website Mentors Showcase ({publicMentors.length})
          </div>
          <div className="space-y-3">
            {publicMentors.map((m, idx) => (
              <div key={idx} className="p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={m.fullName || ''}
                    placeholder="Full Name"
                    onChange={(e) => {
                      const next = [...publicMentors];
                      next[idx] = { ...next[idx], fullName: e.target.value };
                      setSettings({ ...settings, publicMentors: next });
                    }}
                    className="px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white font-semibold"
                  />
                  <input
                    type="text"
                    value={m.roleTitle || ''}
                    placeholder="Role Title"
                    onChange={(e) => {
                      const next = [...publicMentors];
                      next[idx] = { ...next[idx], roleTitle: e.target.value };
                      setSettings({ ...settings, publicMentors: next });
                    }}
                    className="px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white"
                  />
                  <input
                    type="text"
                    value={m.pedigree || ''}
                    placeholder="Pedigree (e.g., Ex-Google)"
                    onChange={(e) => {
                      const next = [...publicMentors];
                      next[idx] = { ...next[idx], pedigree: e.target.value };
                      setSettings({ ...settings, publicMentors: next });
                    }}
                    className="px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white"
                  />
                </div>
                <div className="flex flex-wrap gap-2 items-center">
                  <input
                    type="text"
                    value={m.bio || ''}
                    placeholder="Short bio..."
                    onChange={(e) => {
                      const next = [...publicMentors];
                      next[idx] = { ...next[idx], bio: e.target.value };
                      setSettings({ ...settings, publicMentors: next });
                    }}
                    className="flex-1 min-w-[200px] px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        publicMentors: publicMentors.filter((_, i) => i !== idx)
                      })
                    }
                    className="px-2.5 py-1.5 rounded border border-rose-200 text-rose-700 bg-white font-semibold hover:bg-rose-50 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-2.5">
            <div className="font-semibold text-[#0B3A8C]">Add Public Mentor Profile</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <input
                type="text"
                placeholder="Full Name *"
                value={newMentor.fullName}
                onChange={(e) => setNewMentor({ ...newMentor, fullName: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
              />
              <input
                type="text"
                placeholder="Role Title *"
                value={newMentor.roleTitle}
                onChange={(e) => setNewMentor({ ...newMentor, roleTitle: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
              />
              <input
                type="text"
                placeholder="Pedigree (Ex-Amazon, etc.)"
                value={newMentor.pedigree}
                onChange={(e) => setNewMentor({ ...newMentor, pedigree: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Skills (comma-separated)"
                value={newMentor.skillsText}
                onChange={(e) => setNewMentor({ ...newMentor, skillsText: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
              />
              <input
                type="text"
                placeholder="Avatar image URL (optional)"
                value={newMentor.avatarUrl}
                onChange={(e) => setNewMentor({ ...newMentor, avatarUrl: e.target.value })}
                className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
              />
            </div>
            <input
              type="text"
              placeholder="Mentor biography..."
              value={newMentor.bio}
              onChange={(e) => setNewMentor({ ...newMentor, bio: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
            <button
              type="button"
              onClick={handleAddMentor}
              className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] font-semibold text-[#0B3A8C] hover:bg-slate-50 cursor-pointer"
            >
              + Add Mentor to List
            </button>
          </div>
        </div>

        <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#1565C0]">
          <Save className="w-4 h-4" />
          <span>Save Website Settings</span>
        </button>
      </form>
    </div>
  );
}

export function AdminAuditLogsView() {
  const [logs, setLogs] = useState<any[]>([]);
  useEffect(() => {
    ApiService.listAuditLogs(1).then((r) => setLogs(r.items || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">Security Audit Logs</h1>
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[600px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Actor</th>
              <th className="py-3 px-4">Role</th>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Resource</th>
              <th className="py-3 px-4">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E1ECF8]">
            {logs.map((l) => (
              <tr key={l._id}>
                <td className="py-3 px-4 text-[#5B6B82]">{formatDateTime(l.createdAt)}</td>
                <td className="py-3 px-4 font-semibold">{l.actorEmail}</td>
                <td className="py-3 px-4">{l.actorRole}</td>
                <td className="py-3 px-4 font-mono font-bold text-[#0B3A8C]">{l.action}</td>
                <td className="py-3 px-4">{l.resourceType}</td>
                <td className="py-3 px-4 font-bold text-emerald-700">{l.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminProfileMfaView() {
  const { user, refreshUser } = useAuth();
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [msg, setMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleInitMfa = async () => {
    setErrorMsg('');
    try {
      const res = await ApiService.setupMfa();
      setQrDataUrl(res.qrDataUrl);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to initiate MFA setup.');
    }
  };

  const handleEnableMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setMsg('');
    try {
      const res = await ApiService.enableMfa(mfaCode);
      setMsg(res.message);
      setQrDataUrl('');
      setMfaCode('');
      await refreshUser();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to verify MFA code.');
    }
  };

  const handleDisableMfa = async () => {
    setErrorMsg('');
    setMsg('');
    try {
      await ApiService.disableMfa();
      setMsg('Admin MFA disabled.');
      await refreshUser();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Failed to disable MFA.');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">Admin Profile &amp; MFA</h1>
      {errorMsg && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">{errorMsg}</div>}
      {msg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-bold">{msg}</div>}

      <div className="bg-white rounded-xl p-5 border border-[#E2E8F0] space-y-4">
        <div className="flex items-center justify-between pb-4 border-b border-[#E1ECF8]">
          <div>
            <div className="font-heading font-bold text-2xl text-[#0A1A33]">{user?.fullName}</div>
            <div className="text-xs text-[#5B6B82]">{user?.email} &bull; Role: {user?.role}</div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${user?.mfaEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
            <ShieldCheck className="w-4 h-4" />
            <span>{user?.mfaEnabled ? 'MFA Enabled' : 'MFA Inactive'}</span>
          </span>
        </div>

        <div>
          <h2 className="font-heading font-bold text-lg text-[#0A1A33] flex items-center gap-2 mb-2">
            <KeyRound className="w-4 h-4 text-[#00A8F0]" />
            <span>Authenticator App Multi-Factor Authentication (TOTP)</span>
          </h2>
          <p className="text-xs text-[#5B6B82] mb-4">
            Enforce 2-step authenticator verification when signing into the RIS NextGen Admin Console.
          </p>

          {user?.mfaEnabled ? (
            <button type="button" onClick={handleDisableMfa} className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold cursor-pointer">
              Disable Admin MFA
            </button>
          ) : (
            <div className="space-y-4">
              {!qrDataUrl ? (
                <button type="button" onClick={handleInitMfa} className="px-4 py-2.5 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold cursor-pointer">
                  Configure Authenticator QR Code
                </button>
              ) : (
                <form onSubmit={handleEnableMfa} className="space-y-3">
                  <img src={qrDataUrl} alt="Admin MFA QR Code" className="w-44 h-44 border border-[#D8E8F8] rounded-xl p-2" />
                  <div className="flex gap-2">
                    <input type="text" required placeholder="Enter 6-digit code" value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} className="px-4 py-2 rounded-xl border border-[#D8E8F8] text-xs font-mono" />
                    <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer">Verify &amp; Activate MFA</button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
