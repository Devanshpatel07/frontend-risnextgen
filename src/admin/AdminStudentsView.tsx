'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Search, UserCheck, Ban, Eye } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { EmptyState, TableSkeleton } from '@/components/ui/DataStates';
import { AdminStudentDetailContent } from '@/admin/AdminStudentDetailDrawer';
import { Course } from '@/types/lms';
import { formatCurrencyInr, formatShortDate } from '@/utils/format';

export function AdminStudentsView() {
  const toast = useToast();
  const [students, setStudents] = useState<any[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('all');
  const [batchFilter, setBatchFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [stuRes, crsRes] = await Promise.all([
        ApiService.listStudents({
          search,
          courseId: courseFilter,
          batchId: batchFilter,
          status: statusFilter,
          paymentStatus: paymentFilter
        }),
        ApiService.getCourses({ limit: '50' })
      ]);
      setStudents(stuRes.items || []);
      setCourses(crsRes.items || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, [search, courseFilter, batchFilter, statusFilter, paymentFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">
          Students Directory
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6B82]">
          Real-time learner roster showing purchased courses, progress, and verified INR payments. Click any student for full 360&deg; details.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
        <div className="relative lg:col-span-2">
          <Search className="w-3.5 h-3.5 text-[#5B6B82] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search name, email, phone, or RIS code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#00A8F0]"
          />
        </div>

        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
        >
          <option value="all">All Courses</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>
              {c.title}
            </option>
          ))}
        </select>

        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
        >
          <option value="all">All Batches</option>
          <option value="batch-1">Batch 1</option>
          <option value="batch-2">Batch 2</option>
          <option value="batch-3">Batch 3</option>
        </select>

        <div className="grid grid-cols-2 gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            <option value="all">Status: All</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-2.5 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            <option value="all">Pay: All</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Roster Table */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : students.length === 0 ? (
        <EmptyState
          title="No Matching Students"
          description="Try clearing search filters or check back when learners enroll."
        />
      ) : (
        <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
              <tr>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Registered</th>
                <th className="py-3 px-4">Courses</th>
                <th className="py-3 px-4">Progress</th>
                <th className="py-3 px-4">Total Paid</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {students.map((s) => (
                <tr
                  key={s._id}
                  onClick={() => setSelectedStudentId(s._id)}
                  className="hover:bg-[#F8FBFE] cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="font-bold text-[#0A1A33]">{s.fullName}</div>
                    <div className="text-[11px] font-mono text-[#0B3A8C]">
                      {s.studentCode || 'No Code'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-[#0A1A33]">{s.email}</div>
                    <div className="text-[11px] text-[#5B6B82]">{s.phone || '—'}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                        s.status === 'suspended'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {s.status === 'suspended' ? (
                        <Ban className="w-3 h-3" />
                      ) : (
                        <UserCheck className="w-3 h-3" />
                      )}
                      {s.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#5B6B82]">{formatShortDate(s.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#0A1A33]">
                      {Array.isArray(s.coursesPurchased)
                        ? s.coursesPurchased.length
                        : (s.enrollmentsCount ?? (s.enrollments || []).length)}{' '}
                      {(Array.isArray(s.coursesPurchased) ? s.coursesPurchased.length : (s.enrollmentsCount ?? 0)) === 1
                        ? 'course'
                        : 'courses'}
                    </div>
                    {Array.isArray(s.coursesPurchased) && s.coursesPurchased.length > 0 && (
                      <div className="text-[11px] text-[#5B6B82] truncate max-w-[200px]">
                        {s.coursesPurchased.map((c: any) => c.title).join(', ')}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0B3A8C] rounded-full"
                          style={{ width: `${s.avgProgress || 0}%` }}
                        />
                      </div>
                      <span className="font-semibold text-[#0B3A8C]">{s.avgProgress || 0}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-700">
                    {formatCurrencyInr(s.totalPaid || 0)}
                  </td>
                  <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => setSelectedStudentId(s._id)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] text-[#0B3A8C] font-semibold hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-Over 360 Student Drawer */}
      {selectedStudentId && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1A33]/50 flex justify-end"
          onClick={() => setSelectedStudentId(null)}
        >
          <div
            className="w-full max-w-3xl bg-[#F8FAFC] h-full overflow-y-auto p-4 sm:p-6 shadow-2xl border-l border-[#E2E8F0]"
            onClick={(e) => e.stopPropagation()}
          >
            <AdminStudentDetailContent
              studentId={selectedStudentId}
              isDrawer
              onClose={() => setSelectedStudentId(null)}
              onUpdated={loadData}
            />
          </div>
        </div>
      )}
    </div>
  );
}
