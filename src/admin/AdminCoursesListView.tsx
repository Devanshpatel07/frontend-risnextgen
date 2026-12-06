'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Star,
  Users,
  IndianRupee,
  ArrowRight,
  Upload,
  X,
  BookOpen
} from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { EmptyState, CardGridSkeleton } from '@/components/ui/DataStates';
import { AdminCourseSummary, Category } from '@/types/lms';
import { formatCurrencyInr } from '@/utils/format';

export function AdminCoursesListView() {
  const router = useRouter();
  const toast = useToast();

  const [courses, setCourses] = useState<AdminCourseSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  // Inline category creator state
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    description: '',
    category: '',
    mentorName: 'Dr. Aditya Vikram Singhal',
    duration: '12 Weeks',
    difficultyLevel: 'Intermediate',
    price: 29999,
    oldPrice: 44999,
    thumbnailUrl: '',
    isFeatured: false,
    isPublished: true
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [crsRes, catRes] = await Promise.all([
        ApiService.adminCourses.list({
          ...(search ? { search } : {}),
          ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
          ...(categoryFilter !== 'all' ? { category: categoryFilter } : {})
        }),
        ApiService.listAdminCategories()
      ]);
      setCourses(crsRes.items || []);
      const cats: Category[] = catRes.items || [];
      setCategories(cats);
      if (cats.length > 0 && !form.category) {
        setForm((prev) => ({ ...prev, category: cats[0]._id }));
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleFeatured = async (course: AdminCourseSummary, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await ApiService.adminCourses.updateOverview(course._id, {
        isFeatured: !course.isFeatured
      });
      toast.success(course.isFeatured ? 'Removed from Featured.' : 'Marked as Featured.');
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update featured flag.');
    }
  };

  const handleTogglePublished = async (course: AdminCourseSummary, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await ApiService.adminCourses.updateOverview(course._id, {
        isPublished: !course.isPublished
      });
      toast.success(course.isPublished ? 'Moved course to Draft.' : 'Course published live!');
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update status.');
    }
  };

  const handleInlineCreateCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      const res = await ApiService.createCategory({ name: newCatName.trim() });
      const created: Category = res.category;
      setCategories((prev) => [...prev, created]);
      setForm((prev) => ({ ...prev, category: created._id }));
      setNewCatName('');
      setShowNewCat(false);
      toast.success(`Category "${created.name}" created.`);
    } catch (err: any) {
      toast.error(err?.message || 'Could not create category.');
    }
  };

  const handleCoverUpload = async (file: File) => {
    setUploadingCover(true);
    try {
      const res = await ApiService.uploadCourseImage(file);
      setForm((prev) => ({ ...prev, thumbnailUrl: res.imageUrl }));
      toast.success('Course cover uploaded.');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upload course cover.');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.description.trim().length < 10) {
      toast.error('Description must be at least 10 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await ApiService.createCourse({
        ...form,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice) || undefined
      });
      toast.success('Course created! Opening Course Workspace...');
      setShowCreateModal(false);
      router.push(`/admin/courses/${res.course._id}`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create course.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#0A1A33]">
            Courses &amp; Curriculum
          </h1>
          <p className="text-xs sm:text-sm text-[#5B6B82]">
            Click any course to open its unified Course Workspace (Curriculum, Videos, Batches, Students, Assessments, Live Classes, Certificates).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-lg bg-[#0B3A8C] text-white text-xs font-semibold hover:bg-[#1565C0] inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Course</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-3.5 grid grid-cols-1 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="relative sm:col-span-2">
          <Search className="w-3.5 h-3.5 text-[#5B6B82] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search courses by title, category, or mentor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-lg border border-[#E2E8F0] focus:outline-none focus:ring-2 focus:ring-[#00A8F0]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
        >
          <option value="all">Status: All</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
        >
          <option value="all">Category: All</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Courses List */}
      {loading ? (
        <CardGridSkeleton count={6} />
      ) : courses.length === 0 ? (
        <EmptyState
          title="No Courses Found"
          description="Create your first course or clear filters to manage existing programs."
          action={
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white text-xs font-semibold cursor-pointer"
            >
              Create First Course
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {courses.map((course) => (
            <Link
              key={course._id}
              href={`/admin/courses/${course._id}`}
              className="bg-white rounded-xl border border-[#E2E8F0] hover:border-[#00A8F0] transition-colors overflow-hidden flex flex-col group"
            >
              <div className="relative h-40 bg-slate-100 border-b border-[#E2E8F0] overflow-hidden">
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <BookOpen className="w-8 h-8" />
                  </div>
                )}

                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => handleTogglePublished(course, e)}
                    className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase cursor-pointer ${
                      course.isPublished
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-800/85 text-white'
                    }`}
                  >
                    {course.isPublished ? 'Published' : 'Draft'}
                  </button>
                  <span className="px-2 py-0.5 rounded bg-white/95 text-[#0A1A33] text-[11px] font-semibold">
                    {course.categoryName}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleToggleFeatured(course, e)}
                  title={course.isFeatured ? 'Remove Featured' : 'Mark Featured'}
                  className={`absolute top-2.5 right-2.5 p-1.5 rounded-lg border cursor-pointer ${
                    course.isFeatured
                      ? 'bg-amber-400 border-amber-500 text-white'
                      : 'bg-white/90 border-slate-200 text-slate-400 hover:text-amber-500'
                  }`}
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h3 className="font-heading font-bold text-base text-[#0A1A33] group-hover:text-[#0B3A8C] line-clamp-2">
                    {course.title}
                  </h3>
                  <div className="text-[11px] text-[#5B6B82] mt-1">
                    {course.mentorName} &bull; {course.duration} &bull; {course.difficultyLevel}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-[10px] text-[#5B6B82]">Price</div>
                    <div className="font-bold text-[#0A1A33]">
                      {formatCurrencyInr(course.price)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#5B6B82] flex items-center gap-1">
                      <Users className="w-3 h-3" /> Enrolled
                    </div>
                    <div className="font-bold text-[#0B3A8C]">{course.enrolledCount ?? 0}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[#5B6B82] flex items-center gap-1">
                      <IndianRupee className="w-3 h-3" /> Revenue
                    </div>
                    <div className="font-bold text-emerald-700">
                      {formatCurrencyInr(course.revenue ?? 0)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-[#1565C0] pt-1">
                  <span>Open Course Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create New Course Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 bg-[#0A1A33]/60 flex items-center justify-center p-3 sm:p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="bg-white rounded-xl border border-[#E2E8F0] max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="font-heading font-bold text-xl text-[#0A1A33]">Create New Course</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="font-semibold text-[#0A1A33] block mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  placeholder="e.g., Enterprise Cloud Security Architecture"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#0A1A33] block mb-1">Subtitle</label>
                <input
                  type="text"
                  placeholder="Short one-line outcome or stack summary"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
                />
              </div>

              <div>
                <label className="font-semibold text-[#0A1A33] block mb-1">
                  Description * (min 10 characters)
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  placeholder="Describe what learners will master in this cohort..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
                />
              </div>

              {/* Category with inline + Create New */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-[#0A1A33]">Category *</label>
                  <button
                    type="button"
                    onClick={() => setShowNewCat(!showNewCat)}
                    className="text-[11px] font-semibold text-[#1565C0] hover:underline cursor-pointer"
                  >
                    {showNewCat ? 'Cancel' : '+ Create New Category'}
                  </button>
                </div>
                {showNewCat ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="New category name..."
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0]"
                    />
                    <button
                      type="button"
                      onClick={handleInlineCreateCategory}
                      className="px-3 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold cursor-pointer"
                    >
                      Save Category
                    </button>
                  </div>
                ) : (
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-[#0A1A33] block mb-1">Lead Mentor Name *</label>
                  <input
                    type="text"
                    required
                    value={form.mentorName}
                    onChange={(e) => setForm({ ...form, mentorName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0A1A33] block mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0A1A33] block mb-1">Price (INR) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
                <div>
                  <label className="font-semibold text-[#0A1A33] block mb-1">Difficulty Level</label>
                  <select
                    value={form.difficultyLevel}
                    onChange={(e) => setForm({ ...form, difficultyLevel: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-[#0A1A33] block mb-1">Course Cover Image</label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingCover ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleCoverUpload(f);
                      }}
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Or paste cover image URL..."
                    value={form.thumbnailUrl}
                    onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
                    className="flex-1 min-w-[180px] px-3 py-2 rounded-lg border border-[#E2E8F0]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isPublished}
                    onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  />
                  <span>Publish Immediately</span>
                </label>
                <label className="flex items-center gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  <span>Featured on Homepage</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg border border-[#E2E8F0] font-semibold text-[#5B6B82] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploadingCover}
                  className="px-5 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold hover:bg-[#1565C0] cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Create & Open Workspace'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
