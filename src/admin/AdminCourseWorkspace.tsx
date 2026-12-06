'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Star, Users, IndianRupee, BookOpen } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { CardGridSkeleton } from '@/components/ui/DataStates';
import { CourseOverviewTab } from '@/admin/course-workspace/CourseOverviewTab';
import {
  CourseCurriculumTab,
  CourseVideosTab
} from '@/admin/course-workspace/CourseCurriculumVideosTabs';
import {
  CourseBatchesTab,
  CourseStudentsTab
} from '@/admin/course-workspace/CourseCohortsTab';
import {
  CourseAssignmentsTab,
  CourseQuizzesTab
} from '@/admin/course-workspace/CourseAssessmentsTabs';
import {
  CourseLiveClassesTab,
  CourseAttendanceTab,
  CourseCertificatesTab,
  CourseAnnouncementsTab
} from '@/admin/course-workspace/CourseOperationsTabs';
import { Category, Course } from '@/types/lms';
import { formatCurrencyInr } from '@/utils/format';

const WORKSPACE_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'videos', label: 'Videos' },
  { id: 'batches', label: 'Batches' },
  { id: 'students', label: 'Students' },
  { id: 'assignments', label: 'Assignments' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'sessions', label: 'Live Classes' },
  { id: 'attendance', label: 'Attendance' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'announcements', label: 'Announcements' }
] as const;

type TabId = (typeof WORKSPACE_TABS)[number]['id'];

export function AdminCourseWorkspace({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [attendanceSessionId, setAttendanceSessionId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  const loadWorkspaceHeader = useCallback(async () => {
    try {
      const [ovRes, catRes] = await Promise.all([
        ApiService.adminCourses.getOverview(courseId),
        ApiService.listAdminCategories()
      ]);
      setCourse(ovRes.course);
      setStats(ovRes.stats);
      setCategories(catRes.items || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load course workspace.');
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadWorkspaceHeader();
  }, [loadWorkspaceHeader]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-56 bg-slate-200 rounded animate-pulse" />
        <CardGridSkeleton count={4} />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-xl p-6 text-xs text-rose-700 space-y-2">
        <div className="font-bold text-sm">Course not found</div>
        <Link href="/admin/courses" className="underline font-semibold inline-block">
          Return to Courses List
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header Navigation + Course Summary Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/admin/courses"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B3A8C] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Courses</span>
        </Link>
        <div className="flex items-center gap-2 text-xs">
          <Link
            href={`/courses/${course.slug}`}
            target="_blank"
            className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white font-semibold text-[#475569] hover:text-[#0B3A8C]"
          >
            Preview Public Page
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-16 h-16 rounded-lg border border-[#E2E8F0] bg-slate-50 overflow-hidden shrink-0 hidden sm:flex items-center justify-center">
            {course.thumbnailUrl ? (
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <BookOpen className="w-6 h-6 text-slate-400" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${
                  course.isPublished
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {course.isPublished ? 'Published' : 'Draft'}
              </span>
              {course.isFeatured && (
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[11px] font-bold inline-flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" /> Featured
                </span>
              )}
              <span className="px-2 py-0.5 rounded bg-blue-50 text-[#1565C0] text-[11px] font-semibold">
                {course.categoryName}
              </span>
            </div>
            <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#0A1A33] mt-1 truncate">
              {course.title}
            </h1>
            <div className="text-xs text-[#5B6B82]">
              {course.mentorName} &bull; {course.duration} &bull; {formatCurrencyInr(course.price)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs shrink-0">
          <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] text-[#5B6B82] flex items-center gap-1">
              <Users className="w-3 h-3" /> Enrolled
            </div>
            <div className="font-heading font-bold text-lg text-[#0B3A8C]">
              {stats?.enrolledCount ?? 0}
            </div>
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0]">
            <div className="text-[11px] text-[#5B6B82] flex items-center gap-1">
              <IndianRupee className="w-3 h-3" /> Revenue
            </div>
            <div className="font-heading font-bold text-lg text-emerald-700">
              {formatCurrencyInr(stats?.revenue ?? 0)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] col-span-2 sm:col-span-1">
            <div className="text-[11px] text-[#5B6B82]">Batches / Certs</div>
            <div className="font-heading font-bold text-lg text-[#0A1A33]">
              {stats?.batchesCount ?? 0} / {stats?.certsCount ?? 0}
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable 11-Tab Bar */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] px-2 pt-2 flex overflow-x-auto gap-1 text-xs font-semibold">
        {WORKSPACE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3.5 py-2.5 whitespace-nowrap rounded-t-lg border-b-2 transition-colors cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#0B3A8C] text-[#0B3A8C] bg-[#F8FAFC]'
                : 'border-transparent text-[#5B6B82] hover:text-[#0A1A33]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div>
        {activeTab === 'overview' && (
          <CourseOverviewTab
            course={course}
            categories={categories}
            onRefresh={loadWorkspaceHeader}
            onCategoryCreated={(cat) => setCategories((prev) => [...prev, cat])}
          />
        )}
        {activeTab === 'curriculum' && <CourseCurriculumTab courseId={courseId} />}
        {activeTab === 'videos' && <CourseVideosTab courseId={courseId} />}
        {activeTab === 'batches' && <CourseBatchesTab courseId={courseId} />}
        {activeTab === 'students' && <CourseStudentsTab courseId={courseId} />}
        {activeTab === 'assignments' && <CourseAssignmentsTab courseId={courseId} />}
        {activeTab === 'quizzes' && <CourseQuizzesTab courseId={courseId} />}
        {activeTab === 'sessions' && (
          <CourseLiveClassesTab
            courseId={courseId}
            onJumpToAttendance={(sid) => {
              setAttendanceSessionId(sid);
              setActiveTab('attendance');
            }}
          />
        )}
        {activeTab === 'attendance' && (
          <CourseAttendanceTab courseId={courseId} initialSessionId={attendanceSessionId} />
        )}
        {activeTab === 'certificates' && <CourseCertificatesTab courseId={courseId} />}
        {activeTab === 'announcements' && <CourseAnnouncementsTab courseId={courseId} />}
      </div>
    </div>
  );
}
