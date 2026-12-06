'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Save, Trash2, Upload, ImageOff } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { Category, Course } from '@/types/lms';

interface Props {
  course: Course;
  categories: Category[];
  onRefresh: () => Promise<void>;
  onCategoryCreated: (cat: Category) => void;
}

export function CourseOverviewTab({ course, categories, onRefresh, onCategoryCreated }: Props) {
  const router = useRouter();
  const toast = useToast();

  const [form, setForm] = useState({
    title: course.title || '',
    slug: course.slug || '',
    subtitle: course.subtitle || '',
    description: course.description || '',
    price: course.price ?? 0,
    oldPrice: course.oldPrice ?? 0,
    duration: course.duration || '',
    difficultyLevel: course.difficultyLevel || 'Intermediate',
    category:
      typeof course.category === 'object' && course.category
        ? (course.category as any)._id
        : course.category || categories[0]?._id || '',
    mentorName: course.mentorName || '',
    mentorRole: course.mentorRole || '',
    mentorPedigree: course.mentorPedigree || '',
    thumbnailUrl: course.thumbnailUrl || '',
    isPublished: Boolean(course.isPublished),
    isFeatured: Boolean(course.isFeatured)
  });

  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const handleCoverUpload = async (file: File) => {
    setUploadingCover(true);
    try {
      const res = await ApiService.uploadCourseImage(file);
      setForm((prev) => ({ ...prev, thumbnailUrl: res.imageUrl }));
      toast.success('Cover image uploaded. Click Save Changes to persist.');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to upload image.');
    } finally {
      setUploadingCover(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    try {
      const res = await ApiService.createCategory({ name: newCatName.trim() });
      const created: Category = res.category;
      onCategoryCreated(created);
      setForm((prev) => ({ ...prev, category: created._id }));
      setNewCatName('');
      setShowNewCat(false);
      toast.success(`Created category "${created.name}".`);
    } catch (err: any) {
      toast.error(err?.message || 'Could not create category.');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.description.trim().length < 10) {
      toast.error('Description must contain at least 10 characters.');
      return;
    }
    setSaving(true);
    try {
      await ApiService.adminCourses.updateOverview(course._id, {
        ...form,
        price: Number(form.price),
        oldPrice: Number(form.oldPrice) || undefined
      });
      toast.success('Course overview updated.');
      await onRefresh();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save course changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCourse = async () => {
    if (
      !window.confirm(
        `Permanently delete "${course.title}" along with its curriculum, batches, assignments, quizzes, and live sessions?`
      )
    ) {
      return;
    }
    try {
      await ApiService.deleteCourse(course._id);
      toast.success('Course deleted.');
      router.push('/admin/courses');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to delete course.');
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-5 text-xs">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {/* Cover Preview & Actions */}
          <div className="w-full sm:w-56 shrink-0 space-y-2">
            <div className="h-32 rounded-lg border border-[#E2E8F0] bg-slate-50 overflow-hidden flex items-center justify-center">
              {form.thumbnailUrl ? (
                <img
                  src={form.thumbnailUrl}
                  alt={form.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[11px] text-[#5B6B82]">No cover image</span>
              )}
            </div>
            <div className="flex gap-2">
              <label className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 font-semibold text-center inline-flex items-center justify-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingCover ? 'Uploading...' : 'Replace'}</span>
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
              {form.thumbnailUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, thumbnailUrl: '' })}
                  className="px-2.5 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <ImageOff className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              )}
            </div>
          </div>

          {/* Core Identity */}
          <div className="flex-1 w-full space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-[#0A1A33] block mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
                />
              </div>
              <div>
                <label className="font-semibold text-[#0A1A33] block mb-1">Slug *</label>
                <input
                  type="text"
                  required
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] font-mono"
                />
              </div>
            </div>

            <div>
              <label className="font-semibold text-[#0A1A33] block mb-1">Subtitle</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
              />
            </div>

            <div>
              <label className="font-semibold text-[#0A1A33] block mb-1">Description *</label>
              <textarea
                rows={3}
                required
                minLength={10}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
              />
            </div>
          </div>
        </div>

        {/* Pricing, Category & Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#E2E8F0]">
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
            <label className="font-semibold text-[#0A1A33] block mb-1">Compare / Old Price (INR)</label>
            <input
              type="number"
              min={0}
              value={form.oldPrice}
              onChange={(e) => setForm({ ...form, oldPrice: Number(e.target.value) })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="font-semibold text-[#0A1A33] block mb-1">Duration</label>
            <input
              type="text"
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="font-semibold text-[#0A1A33] block mb-1">Level</label>
            <select
              value={form.difficultyLevel}
              onChange={(e) =>
                setForm({
                  ...form,
                  difficultyLevel: e.target.value as Course['difficultyLevel']
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-[#0A1A33]">Category</label>
              <button
                type="button"
                onClick={() => setShowNewCat(!showNewCat)}
                className="text-[11px] font-semibold text-[#1565C0] hover:underline cursor-pointer"
              >
                {showNewCat ? 'Cancel' : '+ New'}
              </button>
            </div>
            {showNewCat ? (
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Name..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="flex-1 px-2.5 py-2 rounded-lg border border-[#E2E8F0]"
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  className="px-2.5 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold cursor-pointer"
                >
                  Add
                </button>
              </div>
            ) : (
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="font-semibold text-[#0A1A33] block mb-1">Lead Mentor Name</label>
            <input
              type="text"
              value={form.mentorName}
              onChange={(e) => setForm({ ...form, mentorName: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="font-semibold text-[#0A1A33] block mb-1">Mentor Title</label>
            <input
              type="text"
              value={form.mentorRole}
              onChange={(e) => setForm({ ...form, mentorRole: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
          </div>
          <div>
            <label className="font-semibold text-[#0A1A33] block mb-1">Cover Image URL</label>
            <input
              type="text"
              value={form.thumbnailUrl}
              onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E8F0]">
          <div className="flex flex-wrap gap-5">
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              />
              <span>Published (Visible on Public Catalog)</span>
            </label>
            <label className="flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              <span>Featured Program</span>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDeleteCourse}
              className="px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 font-semibold hover:bg-rose-50 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Course</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold hover:bg-[#1565C0] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
