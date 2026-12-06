'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Play, AlertCircle } from 'lucide-react';
import { ApiService } from '@/services/api';
import { QuizItem } from '@/types/lms';
import { EmptyStateBox } from '@/dashboard/DashboardCards';

export default function StudentQuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeQuiz, setActiveQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadQuizzes = useCallback(() => {
    setLoading(true);
    ApiService.getQuizzes()
      .then((res) => setQuizzes(res.items || []))
      .catch((err) => setErrorMsg((err as Error).message || 'Failed to load quizzes.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  const startQuiz = async (quizId: string) => {
    setErrorMsg('');
    try {
      const res = await ApiService.getQuizDetail(quizId);
      setActiveQuiz(res.quiz);
      setQuestions(res.questions || []);
      setAnswers({});
      setResult(null);
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not load quiz.');
    }
  };

  const handleSubmitQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuiz) return;
    setErrorMsg('');
    setSubmitting(true);
    try {
      const res = await ApiService.submitQuizAttempt(activeQuiz._id, {
        answers: Object.entries(answers).map(([questionId, selectedOptionId]) => ({
          questionId,
          selectedOptionId
        })),
        durationSeconds: 120
      });
      setResult(res);
      loadQuizzes();
    } catch (err) {
      setErrorMsg((err as Error).message || 'Could not submit quiz attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">Quizzes &amp; Assessments</h1>
        <p className="text-sm text-[#5B6B82]">
          Validate technical knowledge with instant backend-scored quizzes.
        </p>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {activeQuiz && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-[#00A8F0] shadow-lg space-y-6">
          <div className="flex items-center justify-between border-b border-[#E1ECF8] pb-4">
            <div>
              <span className="text-xs font-bold text-[#00A8F0] uppercase">
                {activeQuiz.course?.title}
              </span>
              <h2 className="font-heading font-bold text-2xl text-[#0A1A33]">{activeQuiz.title}</h2>
            </div>
            <button
              type="button"
              onClick={() => setActiveQuiz(null)}
              className="px-3 py-1.5 rounded-lg border border-[#D8E8F8] text-xs font-semibold text-[#5B6B82] cursor-pointer"
            >
              Close Quiz
            </button>
          </div>

          {result ? (
            <div className="space-y-5">
              <div className="p-6 rounded-2xl bg-[#F8FBFE] border border-[#D8E8F8] text-center">
                {result.attempt.passed ? (
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
                ) : (
                  <XCircle className="w-12 h-12 text-rose-500 mx-auto mb-2" />
                )}
                <h3 className="font-heading font-extrabold text-3xl text-[#0A1A33]">
                  Score: {result.attempt.score}/{result.attempt.totalPoints} (
                  {result.attempt.percentage}%)
                </h3>
                <p className="text-xs font-bold text-[#5B6B82] mt-1">
                  {result.attempt.passed ? 'PASSED' : 'NEEDS REVIEW'}
                </p>
              </div>

              <div className="space-y-3">
                {questions.map((q, idx) => {
                  const bd = result.breakdown?.find((b: any) => String(b.question) === String(q._id));
                  return (
                    <div key={q._id} className="p-4 rounded-xl border border-[#E1ECF8] text-xs">
                      <div className="font-bold text-[#0A1A33] mb-1">
                        Q{idx + 1}. {q.prompt}
                      </div>
                      <div className={bd?.isCorrect ? 'text-emerald-700 font-semibold' : 'text-rose-600 font-semibold'}>
                        {bd?.isCorrect ? 'Correct' : `Incorrect (Correct Answer: ${bd?.correctOptionId})`}
                      </div>
                      {bd?.explanation && (
                        <div className="text-[#5B6B82] mt-1">{bd.explanation}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitQuiz} className="space-y-6">
              {questions.map((q, idx) => (
                <div key={q._id} className="p-4 rounded-2xl bg-[#F8FBFE] border border-[#E1ECF8] space-y-3">
                  <div className="font-semibold text-sm text-[#0A1A33]">
                    {idx + 1}. {q.prompt}
                  </div>
                  <div className="space-y-2">
                    {q.options.map((opt: any) => (
                      <label
                        key={opt.id}
                        className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white border border-[#D8E8F8] text-xs cursor-pointer hover:border-[#00A8F0]"
                      >
                        <input
                          type="radio"
                          name={q._id}
                          required
                          checked={answers[q._id] === opt.id}
                          onChange={() => setAnswers((prev) => ({ ...prev, [q._id]: opt.id }))}
                        />
                        <span>{opt.text}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0] text-white text-xs font-bold cursor-pointer"
              >
                {submitting ? 'Grading Quiz...' : 'Submit Quiz Answers'}
              </button>
            </form>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-[#5B6B82]">Loading quizzes...</div>
      ) : quizzes.length === 0 ? (
        <EmptyStateBox
          title="No Quizzes Available"
          description="Published quizzes for your courses will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {quizzes.map((quiz) => (
            <div key={quiz._id} className="bg-white rounded-2xl p-6 border border-[#D8E8F8] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="px-2.5 py-0.5 rounded-md font-bold bg-[#EAF5FF] text-[#0B3A8C]">
                    {quiz.course?.title}
                  </span>
                  <span className="text-[#5B6B82]">{quiz.questionsCount} Questions</span>
                </div>
                <h2 className="font-heading font-bold text-xl text-[#0A1A33] mb-1">
                  {quiz.title}
                </h2>
                <p className="text-xs text-[#5B6B82] mb-4">{quiz.description}</p>
                <div className="text-xs text-[#0A1A33] flex flex-wrap gap-3 mb-4">
                  <span>Pass: {quiz.passingPercentage}%</span>
                  <span>Attempts: {quiz.attemptsCount ?? 0}/{quiz.maxAttempts}</span>
                  {quiz.bestScorePercent !== null && quiz.bestScorePercent !== undefined && (
                    <span className="font-bold text-emerald-700">
                      Best Score: {quiz.bestScorePercent}%
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => startQuiz(quiz._id)}
                disabled={(quiz.attemptsCount ?? 0) >= quiz.maxAttempts}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0B3A8C] text-white text-xs font-bold hover:bg-[#1565C0] disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>{(quiz.attemptsCount ?? 0) >= quiz.maxAttempts ? 'Max Attempts Reached' : 'Start Quiz'}</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
