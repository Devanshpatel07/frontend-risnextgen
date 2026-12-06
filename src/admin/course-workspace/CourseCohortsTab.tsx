'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Plus, Trash2, UserPlus, ExternalLink } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { TableSkeleton } from '@/components/ui/DataStates';
import { formatCurrencyInr, formatShortDate } from '@/utils/format';

export function CourseBatchesTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    label: '',
    startDate: '',
    endDate: '',
    timing: '6:00 PM IST (Online Live)',
    mode: 'Online',
    seatsLimit: 40,
    isOpen: true
  });
  const [saving, setSaving] = useState(false);

  const loadBatches = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listBatches(courseId);
      setBatches(res.items || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load batches.');
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await ApiService.adminCourses.createBatch(courseId, {
        ...form,
        seatsLimit: Number(form.seatsLimit)
      });
      toast.success('Batch added & synced with public Enroll modal.');
      setForm({
        label: '',
        startDate: '',
        endDate: '',
        timing: '6:00 PM IST (Online Live)',
        mode: 'Online',
        seatsLimit: 40,
        isOpen: true
      });
      loadBatches();
    } catch (err: any) {
      toast.error(err?.message || 'Could not create batch.');
    } finally {
      setSaving(false);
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
          Add Course Batch (Auto-populates Enroll Modal)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Batch label (e.g., Batch 4)"
            value={form.label}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="text"
            required
            placeholder="Start Date (e.g., 15 February 2027)"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="text"
            placeholder="End Date (optional)"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="text"
            placeholder="Timing (e.g., 6:00 PM IST Online Live)"
            value={form.timing}
            onChange={(e) => setForm({ ...form, timing: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="text"
            placeholder="Mode (Online / Hybrid)"
            value={form.mode}
            onChange={(e) => setForm({ ...form, mode: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="number"
            min={1}
            placeholder="Seat Limit"
            value={form.seatsLimit}
            onChange={(e) => setForm({ ...form, seatsLimit: Number(e.target.value) })}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{saving ? 'Creating...' : 'Create Batch'}</span>
        </button>
      </form>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-left min-w-[640px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Batch</th>
              <th className="py-3 px-4">Start / End Date</th>
              <th className="py-3 px-4">Schedule &amp; Mode</th>
              <th className="py-3 px-4">Enrolled / Seats</th>
              <th className="py-3 px-4">Admissions</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {batches.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#5B6B82]">
                  No batches configured for this course yet.
                </td>
              </tr>
            ) : (
              batches.map((b) => (
                <tr key={b._id || b.batchId}>
                  <td className="py-3 px-4 font-bold text-[#0A1A33]">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#0B3A8C]" />
                      <span>{b.label}</span>
                    </div>
                    <div className="text-[10px] font-mono text-[#5B6B82]">{b.batchId}</div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0A1A33]">{b.startDate}</div>
                    {b.endDate && <div className="text-[11px] text-[#5B6B82]">Ends: {b.endDate}</div>}
                  </td>
                  <td className="py-3 px-4 text-[#5B6B82]">
                    <div>{b.timing}</div>
                    <div className="text-[11px]">{b.mode || 'Online'}</div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0B3A8C]">
                    {b.enrolledCount ?? 0} / {b.seatsLimit}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await ApiService.adminCourses.updateBatch(
                            courseId,
                            b._id || b.batchId,
                            { isOpen: !b.isOpen }
                          );
                          toast.success(b.isOpen ? 'Batch closed.' : 'Batch opened.');
                          loadBatches();
                        } catch (err: any) {
                          toast.error(err?.message || 'Update failed.');
                        }
                      }}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer ${
                        b.isOpen
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {b.isOpen ? 'Open' : 'Closed'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete ${b.label}?`)) return;
                        try {
                          await ApiService.adminCourses.deleteBatch(
                            courseId,
                            b._id || b.batchId
                          );
                          toast.success('Batch deleted.');
                          loadBatches();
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
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CourseStudentsTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [availableStudents, setAvailableStudents] = useState<any[]>([]);
  const [batches, setBatches] = useState<any[]>([]);
  const [batchFilter, setBatchFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [addStudentId, setAddStudentId] = useState('');
  const [addBatchId, setAddBatchId] = useState('batch-1');
  const [adding, setAdding] = useState(false);

  const loadStudents = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listStudents(courseId, batchFilter);
      setEnrollments(res.items || []);
      const stuList = res.availableStudents || [];
      setAvailableStudents(stuList);
      if (stuList.length > 0 && !addStudentId) {
        setAddStudentId(stuList[0]._id);
      }
      const bList = res.batches || [];
      setBatches(bList);
      if (bList.length > 0) {
        setAddBatchId((prev) =>
          bList.some((x: any) => x.batchId === prev) ? prev : bList[0].batchId
        );
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load enrolled students.');
    } finally {
      setLoading(false);
    }
  }, [courseId, batchFilter, addStudentId, toast]);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addStudentId) return;
    setAdding(true);
    try {
      await ApiService.adminCourses.addStudent(courseId, {
        studentId: addStudentId,
        batchId: addBatchId
      });
      toast.success('Student enrolled in this course.');
      loadStudents();
    } catch (err: any) {
      toast.error(err?.message || 'Could not add student.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="space-y-5 text-xs">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <form
          onSubmit={handleAddStudent}
          className="lg:col-span-2 bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
        >
          <select
            value={addStudentId}
            onChange={(e) => setAddStudentId(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            {availableStudents.map((s) => (
              <option key={s._id} value={s._id}>
                {s.fullName} ({s.email})
              </option>
            ))}
          </select>
          <select
            value={addBatchId}
            onChange={(e) => setAddBatchId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            {batches.length > 0 ? (
              batches.map((b) => (
                <option key={b.batchId} value={b.batchId}>
                  {b.label} ({b.startDate})
                </option>
              ))
            ) : (
              <>
                <option value="batch-1">Batch 1</option>
                <option value="batch-2">Batch 2</option>
                <option value="batch-3">Batch 3</option>
              </>
            )}
          </select>
          <button
            type="submit"
            disabled={adding || !addStudentId}
            className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{adding ? 'Adding...' : 'Enroll Student'}</span>
          </button>
        </form>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex items-center gap-2">
          <span className="font-semibold text-[#5B6B82] shrink-0">Filter Batch:</span>
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            <option value="all">All Batches ({enrollments.length})</option>
            {batches.map((b) => (
              <option key={b.batchId} value={b.batchId}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-left min-w-[680px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Batch</th>
              <th className="py-3 px-4">Payment / Receipt</th>
              <th className="py-3 px-4">Progress</th>
              <th className="py-3 px-4">Enrolled</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {enrollments.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#5B6B82]">
                  No students enrolled in this course yet.
                </td>
              </tr>
            ) : (
              enrollments.map((enr) => (
                <tr key={enr._id}>
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0A1A33]">
                      {enr.student?.fullName || 'Student'}
                    </div>
                    <div className="text-[11px] text-[#5B6B82]">{enr.student?.email}</div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0B3A8C]">
                    {enr.batchLabel}
                    <div className="text-[11px] font-normal text-[#5B6B82]">{enr.batchDate}</div>
                  </td>
                  <td className="py-3 px-4">
                    {enr.payment ? (
                      <div>
                        <span className="font-bold text-emerald-700">
                          {formatCurrencyInr(enr.payment.amount)}
                        </span>{' '}
                        <span className="font-mono text-[10px] text-[#5B6B82]">
                          ({enr.payment.receiptCode})
                        </span>
                      </div>
                    ) : (
                      <span className="text-[#5B6B82]">{enr.paymentOption || 'Manual Grant'}</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0B3A8C] rounded-full"
                          style={{ width: `${enr.progressPercent || 0}%` }}
                        />
                      </div>
                      <span className="font-semibold text-[#0B3A8C]">{enr.progressPercent || 0}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#5B6B82]">
                    {formatShortDate(enr.enrolledAt)}
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    {enr.student?._id && (
                      <Link
                        href={`/admin/students/${enr.student._id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#E2E8F0] font-semibold text-[#0B3A8C] hover:bg-slate-50"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Profile</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm('Remove student from this course?')) return;
                        try {
                          await ApiService.adminCourses.removeStudent(courseId, enr._id);
                          toast.success('Student removed from course.');
                          loadStudents();
                        } catch (err: any) {
                          toast.error(err?.message || 'Failed to remove student.');
                        }
                      }}
                      className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
