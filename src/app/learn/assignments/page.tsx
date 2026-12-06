'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { FileText, CheckCircle2, Send, Clock, AlertCircle } from 'lucide-react';
import { ApiService } from '@/services/api';
import { AssignmentItem } from '@/types/lms';
import { EmptyStateBox } from '@/dashboard/DashboardCards';
import { formatShortDate } from '@/utils/format';

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [repoOrLinkUrl, setRepoOrLinkUrl] = useState('');
  const [submissionText, setSubmissionText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadAssignments = useCallback(() => {
    setLoading(true);
    ApiService.getAssignments()
      .then((res) => setAssignments(res.items || []))
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load assignments.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const handleSubmit = async (e: React.FormEvent, assignmentId: string) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await ApiService.submitAssignment(assignmentId, {
        repoOrLinkUrl: repoOrLinkUrl.trim() || undefined,
        submissionText: submissionText.trim()
      });
      setStatusMsg('Assignment submitted successfully!');
      setActiveId(null);
      setRepoOrLinkUrl('');
      setSubmissionText('');
      loadAssignments();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not submit assignment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Assignments &amp; Labs</h1>
        <p className="text-sm text-[#5B6B82]">
          Submit project links and architecture reports for mentor &amp; admin evaluation.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          {statusMsg}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-[#5B6B82]">Loading assignments...</div>
      ) : assignments.length === 0 ? (
        <EmptyStateBox
          title="No Assignments Yet"
          description="Assignments published for your enrolled courses will appear here."
        />
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => {
            const sub = a.mySubmission;
            const isEditing = activeId === a._id;
            return (
              <div key={a._id} className="bg-white rounded-2xl p-6 border border-[#D8E8F8] shadow-xs">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2.5 py-0.5 rounded-md font-bold bg-[#EAF5FF] text-[#0B3A8C]">
                        {a.course?.title}
                      </span>
                      <span className="text-[#5B6B82] flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#00A8F0]" />
                        Due {formatShortDate(a.dueDate)}
                      </span>
                      <span className="text-[#5B6B82]">Max Score: {a.maxScore}</span>
                    </div>

                    <h2 className="font-heading font-bold text-xl text-[#0A1A33]">{a.title}</h2>
                    <p className="text-sm text-[#5B6B82]">{a.description}</p>
                    {a.instructions && (
                      <p className="text-xs text-[#0B3A8C] bg-[#F8FBFE] p-3 rounded-xl border border-[#E1ECF8]">
                        <strong>Instructions:</strong> {a.instructions}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0">
                    {sub ? (
                      <div className="text-right space-y-2">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {sub.status.replace('_', ' ').toUpperCase()}
                        </span>
                        {sub.score !== undefined && (
                          <div className="font-heading font-bold text-lg text-[#0B3A8C]">
                            Score: {sub.score}/{a.maxScore}
                          </div>
                        )}
                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveId(isEditing ? null : a._id);
                              setRepoOrLinkUrl(sub.repoOrLinkUrl || '');
                              setSubmissionText(sub.submissionText || '');
                            }}
                            className="text-xs font-bold text-[#1565C0] hover:underline cursor-pointer"
                          >
                            Update Submission
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveId(isEditing ? null : a._id)}
                        className="px-4 py-2.5 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold hover:bg-[#1565C0] flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>{isEditing ? 'Cancel' : 'Submit Assignment'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {sub?.feedback && (
                  <div className="mt-4 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900">
                    <strong>Evaluator Feedback:</strong> {sub.feedback}
                  </div>
                )}

                {isEditing && (
                  <form
                    onSubmit={(e) => handleSubmit(e, a._id)}
                    className="mt-5 pt-5 border-t border-[#E1ECF8] space-y-3"
                  >
                    <input
                      type="url"
                      placeholder="GitHub Repository / Deliverable URL (optional)"
                      value={repoOrLinkUrl}
                      onChange={(e) => setRepoOrLinkUrl(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Explain your implementation, architecture choices, or paste solution notes..."
                      value={submissionText}
                      onChange={(e) => setSubmissionText(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-sm"
                    />
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{submitting ? 'Submitting...' : 'Save Submission'}</span>
                    </button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
