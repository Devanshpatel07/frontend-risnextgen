'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  GripVertical,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  FileText,
  Upload,
  PlaySquare,
  Link2,
  Video,
  Pencil,
  Check
} from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { TableSkeleton } from '@/components/ui/DataStates';
import { extractYouTubeVideoId } from '@/utils/youtube';

export function CourseCurriculumTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [modules, setModules] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Module creation
  const [newModTitle, setNewModTitle] = useState('');
  const [newModDesc, setNewModDesc] = useState('');
  const [dragModId, setDragModId] = useState<string | null>(null);
  const [dragLesson, setDragLesson] = useState<{ moduleId: string; lessonId: string } | null>(null);

  // Add/Edit Lesson per module
  const [addingToModuleId, setAddingToModuleId] = useState<string | null>(null);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [lessonForm, setLessonForm] = useState<{
    title: string;
    description: string;
    durationLabel: string;
    videoAsset: string;
    notesContent: string;
    isFreePreview: boolean;
    resources: Array<{ title: string; fileUrl: string; fileType: string; fileSizeLabel?: string }>;
  }>({
    title: '',
    description: '',
    durationLabel: '30 mins',
    videoAsset: '',
    notesContent: '',
    isFreePreview: false,
    resources: []
  });
  const [uploadingResource, setUploadingResource] = useState(false);

  const loadCurriculum = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.getCurriculum(courseId);
      setModules(res.modules || []);
      setVideos(res.videos || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load curriculum.');
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadCurriculum();
  }, [loadCurriculum]);

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitle.trim()) return;
    try {
      await ApiService.adminCourses.createModule(courseId, {
        title: newModTitle.trim(),
        description: newModDesc.trim() || undefined
      });
      setNewModTitle('');
      setNewModDesc('');
      toast.success('Module added.');
      loadCurriculum();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create module.');
    }
  };

  const handleReorderModules = async (reordered: any[]) => {
    setModules(reordered);
    try {
      await ApiService.adminCourses.reorderModules(
        courseId,
        reordered.map((m) => m._id)
      );
      toast.success('Module order saved.');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to reorder modules.');
      loadCurriculum();
    }
  };

  const moveModuleByOffset = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= modules.length) return;
    const copy = [...modules];
    const [item] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, item);
    handleReorderModules(copy);
  };

  const handleReorderLessons = async (moduleId: string, lessons: any[]) => {
    setModules((prev) =>
      prev.map((m) => (m._id === moduleId ? { ...m, lessons } : m))
    );
    try {
      await ApiService.adminCourses.reorderLessons(
        courseId,
        lessons.map((l) => l._id),
        moduleId
      );
      toast.success('Lesson order saved.');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to reorder lessons.');
      loadCurriculum();
    }
  };

  const moveLessonByOffset = (mod: any, index: number, delta: -1 | 1) => {
    const lessons = [...(mod.lessons || [])];
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= lessons.length) return;
    const [item] = lessons.splice(index, 1);
    lessons.splice(nextIdx, 0, item);
    handleReorderLessons(mod._id, lessons);
  };

  const resetLessonForm = () => {
    setLessonForm({
      title: '',
      description: '',
      durationLabel: '30 mins',
      videoAsset: '',
      notesContent: '',
      isFreePreview: false,
      resources: []
    });
    setAddingToModuleId(null);
    setEditingLessonId(null);
  };

  const handleUploadPdf = async (file: File) => {
    setUploadingResource(true);
    try {
      const res = await ApiService.uploadLessonResource(file);
      setLessonForm((prev) => ({
        ...prev,
        resources: [
          ...prev.resources,
          {
            title: res.filename,
            fileUrl: res.fileUrl,
            fileType: res.filename.toLowerCase().endsWith('.pdf') ? 'pdf' : 'doc',
            fileSizeLabel: res.fileSizeLabel
          }
        ]
      }));
      toast.success(`Uploaded "${res.filename}".`);
    } catch (err: any) {
      toast.error(err?.message || 'Resource upload failed.');
    } finally {
      setUploadingResource(false);
    }
  };

  const handleSaveLesson = async (e: React.FormEvent, moduleId: string) => {
    e.preventDefault();
    try {
      const payload = {
        module: moduleId,
        title: lessonForm.title.trim(),
        description: lessonForm.description.trim() || undefined,
        durationLabel: lessonForm.durationLabel || '30 mins',
        videoAsset: lessonForm.videoAsset || undefined,
        notesContent: lessonForm.notesContent || undefined,
        isFreePreview: lessonForm.isFreePreview,
        resources: lessonForm.resources
      };
      if (editingLessonId) {
        await ApiService.adminCourses.updateLesson(courseId, editingLessonId, payload);
        toast.success('Lesson updated.');
      } else {
        await ApiService.adminCourses.createLesson(courseId, payload);
        toast.success('Lesson created.');
      }
      resetLessonForm();
      loadCurriculum();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to save lesson.');
    }
  };

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="space-y-5 text-xs">
      {/* Add Module Box */}
      <form
        onSubmit={handleCreateModule}
        className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          required
          placeholder="New module title (e.g., Module 5: Cloud Forensics)..."
          value={newModTitle}
          onChange={(e) => setNewModTitle(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0]"
        />
        <input
          type="text"
          placeholder="Optional description..."
          value={newModDesc}
          onChange={(e) => setNewModDesc(e.target.value)}
          className="flex-1 px-3 py-2 rounded-lg border border-[#E2E8F0]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold hover:bg-[#1565C0] inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Module</span>
        </button>
      </form>

      {/* Modules & Child Lessons */}
      <div className="space-y-4">
        {modules.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-[#E2E8F0] p-6 text-center text-[#5B6B82]">
            No modules yet. Add your first module above to build the syllabus.
          </div>
        ) : (
          modules.map((mod, modIdx) => (
            <div
              key={mod._id}
              draggable
              onDragStart={() => setDragModId(mod._id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (!dragModId || dragModId === mod._id) return;
                const fromIdx = modules.findIndex((m) => m._id === dragModId);
                if (fromIdx < 0) return;
                const copy = [...modules];
                const [moved] = copy.splice(fromIdx, 1);
                copy.splice(modIdx, 0, moved);
                setDragModId(null);
                handleReorderModules(copy);
              }}
              className="bg-white rounded-xl border border-[#E2E8F0] overflow-hidden"
            >
              <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                  <div className="min-w-0">
                    <div className="font-heading font-bold text-sm text-[#0A1A33] truncate">
                      {mod.title}
                    </div>
                    {mod.description && (
                      <div className="text-[11px] text-[#5B6B82] truncate">{mod.description}</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={modIdx === 0}
                    onClick={() => moveModuleByOffset(modIdx, -1)}
                    className="p-1.5 rounded border border-[#E2E8F0] bg-white disabled:opacity-40 cursor-pointer"
                    title="Move module up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={modIdx === modules.length - 1}
                    onClick={() => moveModuleByOffset(modIdx, 1)}
                    className="p-1.5 rounded border border-[#E2E8F0] bg-white disabled:opacity-40 cursor-pointer"
                    title="Move module down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      resetLessonForm();
                      setAddingToModuleId(mod._id);
                    }}
                    className="px-2.5 py-1.5 rounded bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Lesson</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete module "${mod.title}" and its lessons?`)) return;
                      try {
                        await ApiService.adminCourses.deleteModule(courseId, mod._id);
                        toast.success('Module deleted.');
                        loadCurriculum();
                      } catch (err: any) {
                        toast.error(err?.message || 'Delete failed.');
                      }
                    }}
                    className="p-1.5 rounded border border-rose-200 text-rose-600 bg-white hover:bg-rose-50 cursor-pointer"
                    title="Delete module"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Lessons List inside Module */}
              <div className="divide-y divide-[#E2E8F0]">
                {(mod.lessons || []).length === 0 ? (
                  <div className="p-4 text-[#5B6B82] text-center">No lessons in this module yet.</div>
                ) : (
                  (mod.lessons || []).map((lesson: any, lIdx: number) => (
                    <div
                      key={lesson._id}
                      draggable
                      onDragStart={() =>
                        setDragLesson({ moduleId: mod._id, lessonId: lesson._id })
                      }
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (!dragLesson || dragLesson.moduleId !== mod._id || dragLesson.lessonId === lesson._id) {
                          return;
                        }
                        const list = [...(mod.lessons || [])];
                        const fromIdx = list.findIndex((x: any) => x._id === dragLesson.lessonId);
                        if (fromIdx < 0) return;
                        const [moved] = list.splice(fromIdx, 1);
                        list.splice(lIdx, 0, moved);
                        setDragLesson(null);
                        handleReorderLessons(mod._id, list);
                      }}
                      className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <GripVertical className="w-3.5 h-3.5 text-slate-400 cursor-grab shrink-0" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#0A1A33]">{lesson.title}</span>
                            {lesson.isFreePreview && (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                FREE PREVIEW
                              </span>
                            )}
                            {lesson.videoAsset && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[#1565C0] text-[10px] font-semibold">
                                {lesson.videoAsset.sourceType || 'video'}: {lesson.videoAsset.title}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#5B6B82]">
                            {lesson.durationLabel} &bull; {(lesson.resources || []).length} resource(s)
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={lIdx === 0}
                          onClick={() => moveLessonByOffset(mod, lIdx, -1)}
                          className="p-1 rounded border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={lIdx === (mod.lessons || []).length - 1}
                          onClick={() => moveLessonByOffset(mod, lIdx, 1)}
                          className="p-1 rounded border border-[#E2E8F0] disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingToModuleId(mod._id);
                            setEditingLessonId(lesson._id);
                            setLessonForm({
                              title: lesson.title || '',
                              description: lesson.description || '',
                              durationLabel: lesson.durationLabel || '30 mins',
                              videoAsset: lesson.videoAsset?._id || '',
                              notesContent: lesson.notesContent || '',
                              isFreePreview: Boolean(lesson.isFreePreview),
                              resources: lesson.resources || []
                            });
                          }}
                          className="p-1.5 rounded border border-[#E2E8F0] text-[#0B3A8C] hover:bg-white cursor-pointer"
                          title="Edit lesson"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete lesson "${lesson.title}"?`)) return;
                            try {
                              await ApiService.adminCourses.deleteLesson(courseId, lesson._id);
                              toast.success('Lesson deleted.');
                              loadCurriculum();
                            } catch (err: any) {
                              toast.error(err?.message || 'Delete failed.');
                            }
                          }}
                          className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Add / Edit Lesson Inline Drawer */}
              {addingToModuleId === mod._id && (
                <form
                  onSubmit={(e) => handleSaveLesson(e, mod._id)}
                  className="p-4 bg-[#F8FBFE] border-t border-[#D8E8F8] space-y-3"
                >
                  <div className="font-bold text-[#0B3A8C]">
                    {editingLessonId ? 'Edit Lesson' : `Add Lesson to "${mod.title}"`}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Lesson title *"
                      value={lessonForm.title}
                      onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                      className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Duration (e.g., 45 mins)"
                      value={lessonForm.durationLabel}
                      onChange={(e) =>
                        setLessonForm({ ...lessonForm, durationLabel: e.target.value })
                      }
                      className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={lessonForm.videoAsset}
                      onChange={(e) =>
                        setLessonForm({ ...lessonForm, videoAsset: e.target.value })
                      }
                      className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
                    >
                      <option value="">Attach Video Asset (Optional)...</option>
                      {videos.map((v) => (
                        <option key={v._id} value={v._id}>
                          [{v.sourceType || 'video'}] {v.title}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-2 font-semibold px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lessonForm.isFreePreview}
                        onChange={(e) =>
                          setLessonForm({ ...lessonForm, isFreePreview: e.target.checked })
                        }
                      />
                      <span>Allow Free Public Preview</span>
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Notes & key takeaways shown below player..."
                    value={lessonForm.notesContent}
                    onChange={(e) =>
                      setLessonForm({ ...lessonForm, notesContent: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
                  />

                  {/* PDF / Study Resource Uploader */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-slate-50">
                        <Upload className="w-3.5 h-3.5 text-[#0B3A8C]" />
                        <span>{uploadingResource ? 'Uploading...' : 'Attach PDF / Resource File'}</span>
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.txt"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadPdf(f);
                          }}
                        />
                      </label>
                      {lessonForm.resources.map((r, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded bg-white border border-[#E2E8F0] inline-flex items-center gap-1.5 text-[11px]"
                        >
                          <FileText className="w-3 h-3 text-[#0B3A8C]" />
                          <span>{r.title}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setLessonForm((prev) => ({
                                ...prev,
                                resources: prev.resources.filter((_, i) => i !== idx)
                              }))
                            }
                            className="text-rose-500 font-bold cursor-pointer"
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={resetLessonForm}
                      className="px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{editingLessonId ? 'Save Lesson' : 'Add Lesson'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function CourseVideosTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [videos, setVideos] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [sourceType, setSourceType] = useState<'youtube' | 'upload' | 'external'>('youtube');
  const [title, setTitle] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [privateSourceUrl, setPrivateSourceUrl] = useState('');
  const [storageKey, setStorageKey] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [durationLabel, setDurationLabel] = useState('45 mins');
  const [speakerName, setSpeakerName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadVideos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listVideos(courseId);
      setVideos(res.videos || []);
      setLessons(res.lessons || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load course videos.');
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const ytPreviewId = sourceType === 'youtube' ? extractYouTubeVideoId(youtubeUrl) : null;

  const handleVideoFileUpload = async (file: File) => {
    setUploading(true);
    try {
      const res = await ApiService.uploadLessonVideo(file);
      setStorageKey(res.storageKey);
      setPrivateSourceUrl(res.privateSourceUrl);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      toast.success(`Uploaded "${res.filename}" (${Math.round(res.sizeBytes / 1024 / 1024)} MB).`);
    } catch (err: any) {
      toast.error(err?.message || 'Video upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sourceType === 'youtube' && !ytPreviewId) {
      toast.error(
        'Please enter a valid YouTube link (watch?v=..., youtu.be/..., studio.youtube.com, shorts, live, or embed).'
      );
      return;
    }
    if (sourceType === 'upload' && !storageKey) {
      toast.error('Please upload a video file first.');
      return;
    }
    setSaving(true);
    try {
      await ApiService.adminCourses.createVideo(courseId, {
        title: title.trim(),
        sourceType,
        ...(sourceType === 'youtube' && ytPreviewId
          ? { youtubeUrl: `https://www.youtube.com/watch?v=${ytPreviewId}` }
          : {}),
        ...(sourceType === 'upload' ? { storageKey, privateSourceUrl } : {}),
        ...(sourceType === 'external' ? { privateSourceUrl: privateSourceUrl.trim() } : {}),
        lesson: lessonId || undefined,
        durationLabel,
        speakerName: speakerName.trim() || undefined
      });
      toast.success('Video recording added to course!');
      setTitle('');
      setYoutubeUrl('');
      setPrivateSourceUrl('');
      setStorageKey('');
      setLessonId('');
      loadVideos();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to add video asset.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="space-y-5 text-xs">
      <form
        onSubmit={handleCreateVideo}
        className="bg-white rounded-xl border border-[#E2E8F0] p-5 space-y-4"
      >
        <div className="font-heading font-bold text-base text-[#0A1A33]">
          Add Course Video (YouTube, File Upload, or Stream URL)
        </div>

        {/* 3 Source Mode Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'youtube', label: 'YouTube Lesson URL', icon: PlaySquare },
            { id: 'upload', label: 'Upload Video (MP4/WebM)', icon: Upload },
            { id: 'external', label: 'External Stream URL', icon: Link2 }
          ].map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSourceType(m.id as any)}
                className={`px-3 py-2 rounded-lg border font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  sourceType === m.id
                    ? 'bg-[#0B3A8C] text-white border-[#0B3A8C]'
                    : 'bg-white text-[#5B6B82] border-[#E2E8F0] hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Video title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <select
            value={lessonId}
            onChange={(e) => setLessonId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
          >
            <option value="">Attach to Lesson (Optional)...</option>
            {lessons.map((l) => (
              <option key={l._id} value={l._id}>
                {l.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Duration (e.g., 45 mins)"
            value={durationLabel}
            onChange={(e) => setDurationLabel(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="text"
            placeholder="Speaker name"
            value={speakerName}
            onChange={(e) => setSpeakerName(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
        </div>

        {sourceType === 'youtube' && (
          <div className="space-y-3">
            <input
              type="text"
              required
              placeholder="Paste any YouTube URL (watch?v=..., youtu.be/..., studio.youtube.com, shorts, live, or <iframe>)"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
            {youtubeUrl.trim() && !ytPreviewId && (
              <p className="text-[11px] text-amber-700 font-medium">
                Paste a valid YouTube link or 11-character ID, or switch to &quot;External Stream URL&quot; for direct MP4/CDN links.
              </p>
            )}
            {ytPreviewId && (
              <div className="max-w-md aspect-video rounded-lg overflow-hidden border border-[#E2E8F0] bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${ytPreviewId}?rel=0&modestbranding=1`}
                  title="YouTube video preview"
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        )}

        {sourceType === 'upload' && (
          <div className="flex flex-wrap items-center gap-3">
            <label className="px-4 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4 text-[#0B3A8C]" />
              <span>{uploading ? 'Uploading video...' : 'Choose Video File (up to 250MB)'}</span>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleVideoFileUpload(f);
                }}
              />
            </label>
            {storageKey && (
              <span className="text-emerald-700 font-semibold">
                Ready: {storageKey}
              </span>
            )}
          </div>
        )}

        {sourceType === 'external' && (
          <input
            type="url"
            required
            placeholder="Private / CDN MP4 stream URL..."
            value={privateSourceUrl}
            onChange={(e) => setPrivateSourceUrl(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
        )}

        <button
          type="submit"
          disabled={saving || uploading}
          className="px-5 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold hover:bg-[#1565C0] cursor-pointer"
        >
          {saving ? 'Saving Video...' : 'Save Course Video'}
        </button>
      </form>

      {/* Course Videos Table */}
      <div className="bg-white rounded-xl border border-[#E2E8F0] overflow-x-auto">
        <table className="w-full text-left min-w-[640px]">
          <thead className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#5B6B82] uppercase text-[11px] font-bold">
            <tr>
              <th className="py-3 px-4">Video Title</th>
              <th className="py-3 px-4">Source</th>
              <th className="py-3 px-4">Duration</th>
              <th className="py-3 px-4">Attached Lesson</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {videos.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[#5B6B82]">
                  No videos added to this course yet.
                </td>
              </tr>
            ) : (
              videos.map((v) => {
                const linkedLesson = lessons.find((l) => l.videoAsset?._id === v._id);
                return (
                  <tr key={v._id}>
                    <td className="py-3 px-4 font-semibold text-[#0A1A33]">
                      <div className="flex items-center gap-2">
                        <Video className="w-3.5 h-3.5 text-[#0B3A8C]" />
                        <span>{v.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                          v.sourceType === 'youtube'
                            ? 'bg-rose-50 text-rose-700'
                            : v.sourceType === 'upload'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-blue-50 text-[#1565C0]'
                        }`}
                      >
                        {v.sourceType || v.provider}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#5B6B82]">{v.durationLabel}</td>
                    <td className="py-3 px-4 text-[#5B6B82]">
                      <select
                        value={linkedLesson?._id || ''}
                        onChange={async (e) => {
                          if (!e.target.value) return;
                          try {
                            await ApiService.adminCourses.updateVideo(courseId, v._id, {
                              lesson: e.target.value
                            });
                            toast.success('Video linked to lesson.');
                            loadVideos();
                          } catch (err: any) {
                            toast.error(err?.message || 'Link failed.');
                          }
                        }}
                        className="px-2 py-1 rounded border border-[#E2E8F0] bg-white max-w-[200px]"
                      >
                        <option value="">Unlinked</option>
                        {lessons.map((l) => (
                          <option key={l._id} value={l._id}>
                            {l.title}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm(`Delete video "${v.title}"?`)) return;
                          try {
                            await ApiService.adminCourses.deleteVideo(courseId, v._id);
                            toast.success('Video deleted.');
                            loadVideos();
                          } catch (err: any) {
                            toast.error(err?.message || 'Failed to delete video.');
                          }
                        }}
                        className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
