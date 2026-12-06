'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FileCheck2, HelpCircle, Plus, Trash2, Check } from 'lucide-react';
import { ApiService } from '@/services/api';
import { useToast } from '@/components/ui/ToastProvider';
import { TableSkeleton } from '@/components/ui/DataStates';
import { formatDateTime, formatShortDate } from '@/utils/format';

export function CourseAssignmentsTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [assignments, setAssignments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    title: '',
    maxScore: 100,
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    description: '',
    instructions: ''
  });
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [gradeForm, setGradeForm] = useState({
    score: 90,
    feedback: '',
    status: 'graded' as 'graded' | 'needs_revision'
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listAssignments(courseId);
      setAssignments(res.assignments || []);
      setSubmissions(res.submissions || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load assignments.');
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
      await ApiService.adminCourses.createAssignment(courseId, {
        ...form,
        maxScore: Number(form.maxScore)
      });
      toast.success('Assignment created.');
      setForm({
        title: '',
        maxScore: 100,
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        description: '',
        instructions: ''
      });
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Could not create assignment.');
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewingId) return;
    try {
      await ApiService.adminCourses.reviewSubmission(courseId, reviewingId, {
        score: Number(gradeForm.score),
        feedback: gradeForm.feedback,
        status: gradeForm.status
      });
      toast.success('Submission graded & student notified.');
      setReviewingId(null);
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to grade submission.');
    }
  };

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="space-y-5 text-xs">
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-3"
      >
        <div className="font-heading font-bold text-base text-[#0A1A33]">
          Create Course Assignment
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Assignment title *"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              required
              min={1}
              value={form.maxScore}
              onChange={(e) => setForm({ ...form, maxScore: Number(e.target.value) })}
              className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
              placeholder="Max Score"
            />
            <input
              type="date"
              required
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
            />
          </div>
        </div>
        <textarea
          rows={2}
          required
          minLength={5}
          placeholder="Description & requirements..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Publish Assignment</span>
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Assignments List */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
          <div className="font-heading font-bold text-base text-[#0A1A33]">
            Course Assignments ({assignments.length})
          </div>
          {assignments.length === 0 ? (
            <p className="text-[#5B6B82]">No assignments created for this course.</p>
          ) : (
            assignments.map((a) => (
              <div
                key={a._id}
                className="p-3 rounded-lg border border-[#E2E8F0] flex items-start justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-[#0A1A33]">{a.title}</div>
                  <div className="text-[#5B6B82] mt-0.5 line-clamp-2">{a.description}</div>
                  <div className="text-[11px] text-[#0B3A8C] font-semibold mt-1">
                    Due: {formatShortDate(a.dueDate)} &bull; Max: {a.maxScore} pts
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete assignment "${a.title}"?`)) return;
                    try {
                      await ApiService.adminCourses.deleteAssignment(courseId, a._id);
                      toast.success('Assignment deleted.');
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

        {/* Submissions Review Queue */}
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
          <div className="font-heading font-bold text-base text-[#0A1A33]">
            Student Submissions ({submissions.length})
          </div>
          {submissions.length === 0 ? (
            <p className="text-[#5B6B82]">No submissions yet for this course.</p>
          ) : (
            submissions.map((sub) => (
              <div key={sub._id} className="p-3 rounded-lg border border-[#E2E8F0] space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-[#0A1A33]">
                      {sub.student?.fullName} &mdash; {sub.assignment?.title}
                    </div>
                    <div className="text-[11px] text-[#5B6B82]">
                      {formatDateTime(sub.submittedAt)}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                      sub.status === 'graded'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    {sub.status} {sub.score !== undefined ? `(${sub.score}/${sub.assignment?.maxScore || 100})` : ''}
                  </span>
                </div>
                {sub.submissionText && (
                  <div className="p-2 rounded bg-[#F8FAFC] text-[#475569]">{sub.submissionText}</div>
                )}
                {sub.repoOrLinkUrl && (
                  <a
                    href={sub.repoOrLinkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#1565C0] font-semibold underline block truncate"
                  >
                    {sub.repoOrLinkUrl}
                  </a>
                )}

                {reviewingId === sub._id ? (
                  <form onSubmit={handleReviewSubmit} className="pt-2 border-t border-[#E2E8F0] space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        required
                        min={0}
                        max={sub.assignment?.maxScore || 100}
                        value={gradeForm.score}
                        onChange={(e) => setGradeForm({ ...gradeForm, score: Number(e.target.value) })}
                        className="px-2.5 py-1.5 rounded border border-[#E2E8F0]"
                      />
                      <select
                        value={gradeForm.status}
                        onChange={(e) => setGradeForm({ ...gradeForm, status: e.target.value as any })}
                        className="px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white"
                      >
                        <option value="graded">Graded (Pass)</option>
                        <option value="needs_revision">Needs Revision</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Mentor feedback for student..."
                      value={gradeForm.feedback}
                      onChange={(e) => setGradeForm({ ...gradeForm, feedback: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded border border-[#E2E8F0]"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setReviewingId(null)}
                        className="px-3 py-1 rounded border border-[#E2E8F0] cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 rounded bg-emerald-600 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Save Grade</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReviewingId(sub._id);
                      setGradeForm({
                        score: sub.score ?? 85,
                        feedback: sub.feedback || '',
                        status: sub.status === 'needs_revision' ? 'needs_revision' : 'graded'
                      });
                    }}
                    className="px-3 py-1.5 rounded bg-[#0B3A8C] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>{sub.status === 'graded' ? 'Update Grade' : 'Grade Submission'}</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

interface QuizQuestionDraft {
  prompt: string;
  options: [string, string, string, string];
  correctIdx: number;
  explanation: string;
}

export function CourseQuizzesTab({ courseId }: { courseId: string }) {
  const toast = useToast();
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [passingPercentage, setPassingPercentage] = useState(60);
  const [questions, setQuestions] = useState<QuizQuestionDraft[]>([
    {
      prompt: '',
      options: ['', '', '', ''],
      correctIdx: 0,
      explanation: ''
    }
  ]);

  const loadQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ApiService.adminCourses.listQuizzes(courseId);
      setQuizzes(res.quizzes || []);
      setAttempts(res.attempts || []);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to load quizzes.');
    } finally {
      setLoading(false);
    }
  }, [courseId, toast]);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    const optIds = ['a', 'b', 'c', 'd'];
    const formattedQuestions = questions.map((q, idx) => ({
      prompt: q.prompt.trim(),
      options: q.options.map((text, oi) => ({ id: optIds[oi], text: text.trim() })),
      correctOptionId: optIds[q.correctIdx] || 'a',
      explanation: q.explanation.trim() || undefined,
      points: 1,
      order: idx + 1
    }));
    try {
      await ApiService.adminCourses.createQuiz(courseId, {
        title: title.trim(),
        description: description.trim() || undefined,
        timeLimitMinutes: Number(timeLimitMinutes),
        passingPercentage: Number(passingPercentage),
        questions: formattedQuestions
      });
      toast.success('Quiz published to course!');
      setTitle('');
      setDescription('');
      setQuestions([{ prompt: '', options: ['', '', '', ''], correctIdx: 0, explanation: '' }]);
      loadQuizzes();
    } catch (err: any) {
      toast.error(err?.message || 'Could not create quiz.');
    }
  };

  if (loading) return <TableSkeleton rows={5} />;

  return (
    <div className="space-y-5 text-xs">
      <form
        onSubmit={handleCreateQuiz}
        className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-4"
      >
        <div className="font-heading font-bold text-base text-[#0A1A33]">
          Build Course Quiz
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Quiz title *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="number"
            min={5}
            value={timeLimitMinutes}
            onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
            placeholder="Time (mins)"
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
          <input
            type="number"
            min={1}
            max={100}
            value={passingPercentage}
            onChange={(e) => setPassingPercentage(Number(e.target.value))}
            placeholder="Pass %"
            className="px-3 py-2 rounded-lg border border-[#E2E8F0]"
          />
        </div>

        <div className="space-y-3">
          {questions.map((q, qIdx) => (
            <div key={qIdx} className="p-3.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#0B3A8C]">Question #{qIdx + 1}</span>
                {questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                    className="text-rose-600 font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                required
                placeholder="Question prompt *"
                value={q.prompt}
                onChange={(e) =>
                  setQuestions((prev) =>
                    prev.map((item, i) => (i === qIdx ? { ...item, prompt: e.target.value } : item))
                  )
                }
                className="w-full px-3 py-2 rounded-lg border border-[#E2E8F0] bg-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`correct-${qIdx}`}
                      checked={q.correctIdx === oIdx}
                      onChange={() =>
                        setQuestions((prev) =>
                          prev.map((item, i) => (i === qIdx ? { ...item, correctIdx: oIdx } : item))
                        )
                      }
                      title="Mark as correct option"
                    />
                    <input
                      type="text"
                      required
                      placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                      value={opt}
                      onChange={(e) =>
                        setQuestions((prev) =>
                          prev.map((item, i) => {
                            if (i !== qIdx) return item;
                            const nextOpts: [string, string, string, string] = [...item.options] as any;
                            nextOpts[oIdx] = e.target.value;
                            return { ...item, options: nextOpts };
                          })
                        )
                      }
                      className="flex-1 px-2.5 py-1.5 rounded border border-[#E2E8F0] bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setQuestions((prev) => [
                ...prev,
                { prompt: '', options: ['', '', '', ''], correctIdx: 0, explanation: '' }
              ])
            }
            className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] font-semibold text-[#0B3A8C] hover:bg-slate-50 cursor-pointer"
          >
            + Add Question
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-[#0B3A8C] text-white font-semibold hover:bg-[#1565C0] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Save &amp; Publish Quiz</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
          <div className="font-heading font-bold text-base text-[#0A1A33]">
            Quizzes ({quizzes.length})
          </div>
          {quizzes.map((qz) => (
            <div key={qz._id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between gap-2">
              <div>
                <div className="font-bold text-[#0A1A33]">{qz.title}</div>
                <div className="text-[11px] text-[#5B6B82]">
                  {qz.questionsCount} questions &bull; {qz.timeLimitMinutes} mins &bull; Pass {qz.passingPercentage}%
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Delete quiz "${qz.title}"?`)) return;
                  try {
                    await ApiService.adminCourses.deleteQuiz(courseId, qz._id);
                    toast.success('Quiz deleted.');
                    loadQuizzes();
                  } catch (err: any) {
                    toast.error(err?.message || 'Delete failed.');
                  }
                }}
                className="p-1.5 rounded border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer h-fit"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-[#E2E8F0] p-4 space-y-2.5">
          <div className="font-heading font-bold text-base text-[#0A1A33]">
            Recent Quiz Attempts ({attempts.length})
          </div>
          {attempts.length === 0 ? (
            <p className="text-[#5B6B82]">No student attempts yet.</p>
          ) : (
            attempts.map((at) => (
              <div key={at._id} className="p-3 rounded-lg border border-[#E2E8F0] flex justify-between gap-2">
                <div>
                  <div className="font-semibold text-[#0A1A33]">{at.student?.fullName}</div>
                  <div className="text-[11px] text-[#5B6B82]">{at.quiz?.title}</div>
                </div>
                <span
                  className={`px-2 py-0.5 rounded font-bold h-fit ${
                    at.passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {at.percentage}% ({at.score}/{at.totalPoints})
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
