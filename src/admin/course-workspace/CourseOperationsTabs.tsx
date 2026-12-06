'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Award, Bell, Calendar, Check, ClipboardList, Plus, Trash2, Pin } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { TableSkeleton } from '@/components/ui/DataStates';
import { formatDateTime, formatShortDate } from '@/utils/format';

export function CourseLiveClassesTab({
  courseId,
  onJumpToAttendance
}: {
  courseId: string;
  onJumpToAttendance: (sessionId: string) => void;
}) {
  const toast = useToast();
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    title: '',
    mentorName: 'Dr. Aditya Vikram Singhal',
    batchId: 'batch-1',
    batchLabel: 'Batch 1',
    scheduledAt: new Date(Date.now() + 86400000).toISOString().slice(0, 16),
    timingLabel: '6:00 PM IST',
    durationMinutes: 90,
    platform: 'Zoom',
    meetingUrl: 'https://zoom.us/j/9988776655',
    meetingPasscode: 'RIS2026'
  });

  const loadSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listSessions(courseId);
      setSessions(res.items || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load live sessions.');
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ApiService.adminCourses.createSession(courseId, {
        ...form,
        durationMinutes: Number(form.durationMinutes)
      });
      toast.success('Live session scheduled & students notified.');
      setForm((prev) => ({ ...prev, title: '' }));
      loadSessions();
    } catch (err: any) {
      toast.error(err?.message || 'Could not schedule session.');
    }
  };

  if (loading) return <TableSkeleton rows={4} />;

  return (
    <div className="space-y-5 text-xs">
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-3"
      >
        <div className="font-heading font-bold text-base text-[#0A1A33]">
          Schedule Live Online Class
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Session topic *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="text"
            required
            placeholder="Mentor Name *"
            value={form.mentorName}
            onChange={(e) => setForm({ ...form, mentorName: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="datetime-local"
            required
            value={form.scheduledAt}
            onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <select
            value={form.platform}
            onChange={(e) => setForm({ ...form, platform: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            <option value="Zoom">Zoom</option>
            <option value="Google Meet">Google Meet</option>
            <option value="Microsoft Teams">Microsoft Teams</option>
          </select>
          <input
            type="url"
            required
            placeholder="Meeting Join URL"
            value={form.meetingUrl}
            onChange={(e) => setForm({ ...form, meetingUrl: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="text"
            placeholder="Passcode (optional)"
            value={form.meetingPasscode}
            onChange={(e) => setForm({ ...form, meetingPasscode: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Schedule Class</span>
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-left min-w-[680px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Session</th>
              <th className="py-3 px-4">Host</th>
              <th className="py-3 px-4">Schedule</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {sessions.map((s) => (
              <tr key={s._id}>
                <td className="py-3 px-4">
                  <div className="font-bold text-[#0A1A33]">{s.title}</div>
                  <div className="text-[11px] text-[#5B6B82]">
                    {s.platform} &bull; {s.batchLabel}
                  </div>
                </td>
                <td className="py-3 px-4 text-[#0A1A33]">{s.mentorName || s.instructorName}</td>
                <td className="py-3 px-4 text-[#5B6B82]">{formatDateTime(s.scheduledAt)}</td>
                <td className="py-3 px-4">
                  <select
                    value={s.status}
                    onChange={async (e) => {
                      try {
                        await ApiService.adminCourses.updateSession(courseId, s._id, {
                          status: e.target.value
                        });
                        toast.success('Session status updated.');
                        loadSessions();
                      } catch (err: any) {
                        toast.error(err?.message || 'Update failed.');
                      }
                    }}
                    className="px-2 py-1 rounded border border-[#E2E8F0] bg-white font-semibold"
                  >
                    <option value="scheduled">Scheduled</option>
                    <option value="live">Live Now</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-right space-x-1.5">
                  <button
                    type="button"
                    onClick={() => onJumpToAttendance(s._id)}
                    className="px-2.5 py-1.5 rounded border border-[#E2E8F0] font-semibold text-[#0B3A8C] hover:bg-slate-50 cursor-pointer"
                  >
                    Attendance
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm('Delete this live session?')) return;
                      try {
                        await ApiService.adminCourses.deleteSession(courseId, s._id);
                        toast.success('Live session deleted.');
                        loadSessions();
                      } catch (err: any) {
                        toast.error(err?.message || 'Delete failed.');
                      }
                    }}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CourseAttendanceTab({
  courseId,
  initialSessionId
}: {
  courseId: string;
  initialSessionId?: string;
}) {
  const toast = useToast();
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState(initialSessionId || '');
  const [roster, setRoster] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadRoster = useCallback(
    async (sid: string) => {
      if (!sid) return;
      try {
        const res = await ApiService.adminCourses.getSessionAttendance(courseId, sid);
        setRoster(res.roster || []);
        setHistory(res.history || []);
      } catch (err: any) {
        toast.error(err?.message || 'Failed to load attendance roster.');
      }
    },
    [courseId, toast]
  );

  useEffect(() => {
    ApiService.adminCourses
      .listSessions(courseId)
      .then((res) => {
        const list = res.items || [];
        setSessions(list);
        const firstId =
          initialSessionId && list.some((x: any) => x._id === initialSessionId)
            ? initialSessionId
            : list[0]?._id || '';
        setSelectedSessionId(firstId);
        if (firstId) return loadRoster(firstId);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [courseId, initialSessionId, loadRoster]);

  const handleSaveAttendance = async () => {
    if (!selectedSessionId) return;
    setSaving(true);
    try {
      await ApiService.adminCourses.markSessionAttendance(courseId, selectedSessionId, {
        records: roster.map((r) => ({
          studentId: r.student?._id,
          status: r.status,
          remarks: r.remarks
        }))
      });
      toast.success('Attendance records saved.');
      await loadRoster(selectedSessionId);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save attendance.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="space-y-5 text-xs">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1">
          <ClipboardList className="w-4 h-4 text-[#0B3A8C]" />
          <select
            value={selectedSessionId}
            onChange={(e) => {
              setSelectedSessionId(e.target.value);
              loadRoster(e.target.value);
            }}
            className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white font-semibold"
          >
            {sessions.length === 0 ? (
              <option value="">No live sessions scheduled yet</option>
            ) : (
              sessions.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.title} ({formatShortDate(s.scheduledAt)})
                </option>
              ))
            )}
          </select>
        </div>

        <button
          type="button"
          disabled={saving || roster.length === 0}
          onClick={handleSaveAttendance}
          className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
        </button>
      </div>

      {roster.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
          <table className="w-full text-left min-w-[540px]">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Batch</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {roster.map((r, idx) => (
                <tr key={r.student?._id || idx}>
                  <td className="py-2.5 px-4 font-semibold text-[#0A1A33]">
                    {r.student?.fullName}
                    <div className="text-[11px] font-normal text-[#5B6B82]">{r.student?.email}</div>
                  </td>
                  <td className="py-2.5 px-4 text-[#5B6B82]">{r.batchLabel}</td>
                  <td className="py-2.5 px-4">
                    <select
                      value={r.status}
                      onChange={(e) =>
                        setRoster((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, status: e.target.value } : item))
                        )
                      }
                      className="px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white font-semibold"
                    >
                      <option value="present">Present</option>
                      <option value="late">Late</option>
                      <option value="excused">Excused</option>
                      <option value="absent">Absent</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-4">
                    <input
                      type="text"
                      placeholder="Optional note..."
                      value={r.remarks || ''}
                      onChange={(e) =>
                        setRoster((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, remarks: e.target.value } : item
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 rounded border border-[#E2E8F0]"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {history.length > 0 && (
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2">
          <div className="font-heading font-bold text-sm text-[#0A1A33]">
            Recent Course Attendance Records
          </div>
          <div className="divide-y divide-[#E2E8F0]">
            {history.slice(0, 12).map((h) => (
              <div key={h._id} className="py-2 flex justify-between gap-2">
                <span>
                  <strong className="text-[#0A1A33]">{h.student?.fullName}</strong> &mdash;{' '}
                  {h.liveSession?.title}
                </span>
                <span className="uppercase font-bold text-[#0B3A8C]">{h.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CourseCertificatesTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [certs, setCerts] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [studentId, setStudentId] = useState('');
  const [completionPercent, setCompletionPercent] = useState(100);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listCertificates(courseId);
      setCerts(res.items || []);
      const enrs = res.enrollments || [];
      setEnrollments(enrs);
      if (enrs.length > 0 && !studentId && enrs[0].student?._id) {
        setStudentId(enrs[0].student._id);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load certificates.');
    } finally {
      setLoading(false);
    }
  }, [courseId, studentId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    try {
      await ApiService.adminCourses.issueCertificate(courseId, {
        studentId,
        completionPercent: Number(completionPercent)
      });
      toast.success('Certificate issued & student notified!');
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Could not issue certificate.');
    }
  };

  if (loading) return <TableSkeleton rows={4} />;

  return (
    <div className="space-y-5 text-xs">
      <form
        onSubmit={handleIssue}
        className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center"
      >
        <select
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
        >
          {enrollments.length === 0 ? (
            <option value="">No enrolled students yet</option>
          ) : (
            enrollments.map((e) => (
              <option key={e._id} value={e.student?._id}>
                {e.student?.fullName} ({e.progressPercent || 0}% progress)
              </option>
            ))
          )}
        </select>
        <input
          type="number"
          min={1}
          max={100}
          value={completionPercent}
          onChange={(e) => setCompletionPercent(Number(e.target.value))}
          className="w-full sm:w-28 px-3 py-2 rounded-lg border border-[#E2E8F0]"
          placeholder="Completion %"
        />
        <button
          type="submit"
          disabled={!studentId}
          className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Award className="w-3.5 h-3.5" />
          <span>Issue Certificate</span>
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Credential ID</th>
              <th className="py-3 px-4">Recipient</th>
              <th className="py-3 px-4">Issued</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {certs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[#5B6B82]">
                  No certificates issued for this course yet.
                </td>
              </tr>
            ) : (
              certs.map((c) => (
                <tr key={c._id}>
                  <td className="py-3 px-4 font-mono font-bold text-[#0B3A8C]">
                    {c.certificateCode}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0A1A33]">
                    {c.studentName || c.student?.fullName}
                  </td>
                  <td className="py-3 px-4 text-[#5B6B82]">{formatShortDate(c.issuedAt)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                        c.status === 'issued'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    {c.status === 'issued' && (
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Revoke certificate ${c.certificateCode}?`)) return;
                          try {
                            await ApiService.adminCourses.revokeCertificate(
                              courseId,
                              c._id,
                              'Revoked via Course Workspace'
                            );
                            toast.success('Certificate revoked.');
                            loadData();
                          } catch (err: any) {
                            toast.error(err?.message || 'Revoke failed.');
                          }
                        }}
                        className="px-2.5 py-1 rounded border border-rose-200 text-rose-700 font-semibold hover:bg-rose-50 cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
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

export function CourseAnnouncementsTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<'info' | 'important' | 'urgent'>('info');
  const [isPinned, setIsPinned] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listAnnouncements(courseId);
      setItems(res.items || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ApiService.adminCourses.createAnnouncement(courseId, {
        title: title.trim(),
        content: content.trim(),
        priority,
        isPinned,
        isPublished: true
      });
      toast.success('Course announcement published & pushed to enrolled learners!');
      setTitle('');
      setContent('');
      setIsPinned(false);
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Could not publish announcement.');
    }
  };

  if (loading) return <TableSkeleton rows={4} />;

  return (
    <div className="space-y-5 text-xs">
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-3"
      >
        <div className="font-heading font-bold text-base text-[#0A1A33]">
          Post Course-Specific Announcement
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Announcement headline *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as any)}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            <option value="info">Priority: Info</option>
            <option value="important">Priority: Important</option>
            <option value="urgent">Priority: Urgent</option>
          </select>
        </div>
        <textarea
          rows={2}
          required
          placeholder="Message to students enrolled in this course..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
            />
            <span>Pin to top</span>
          </label>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Publish Announcement</span>
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {items.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-[#E2E8F0] p-6 text-center text-[#5B6B82]">
            No announcements posted for this course yet.
          </div>
        ) : (
          items.map((a) => (
            <div
              key={a._id}
              className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-start justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-sm text-[#0A1A33]">{a.title}</span>
                  {a.isPinned && (
                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-bold inline-flex items-center gap-1">
                      <Pin className="w-3 h-3" /> Pinned
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded bg-blue-50 text-[#0B3A8C] text-[10px] font-bold uppercase">
                    {a.priority}
                  </span>
                </div>
                <p className="text-[#475569] mt-1">{a.content}</p>
                <div className="text-[11px] text-[#5B6B82] mt-1">
                  {formatDateTime(a.publishedAt || a.createdAt)}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await ApiService.adminCourses.deleteAnnouncement(courseId, a._id);
                    toast.success('Announcement deleted.');
                    loadData();
                  } catch (err: any) {
                    toast.error(err?.message || 'Delete failed.');
                  }
                }}
                className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
