'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Clock,
  Video,
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  Award,
  ArrowRight,
  ChevronRight,
  Lock,
  PlayCircle
} from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CTAButton } from '@/components/CTAButton';
import { ApiService } from '@/services/api';
import { useModals } from '@/context/ModalContext';
import { useAuth } from '@/hooks/useAuth';
import { Course, CurriculumModule, Mentor } from '@/types/lms';
import { formatCurrencyInr, getDiscountPercent } from '@/utils/format';

export default function CourseDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || '');
  const { openEnroll } = useModals();
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    ApiService.getCourseDetail(slug)
      .then((res) => {
        setCourse(res.course);
        setCurriculum(res.curriculum || []);
      })
      .catch((err) => setError((err as Error).message || 'Course not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  const mentorObj =
    course?.mentor && typeof course.mentor === 'object' ? (course.mentor as Mentor) : null;

  return (
    <PublicLayout>
      {loading ? (
        <div className="max-w-7xl mx-auto px-4 py-24 text-center text-sm text-[#5B6B82]">
          Loading course syllabus and curriculum...
        </div>
      ) : error || !course ? (
        <div className="max-w-xl mx-auto px-4 py-24 text-center">
          <h1 className="font-heading font-bold text-3xl text-[#0A1A33] mb-3">
            Course Not Found
          </h1>
          <p className="text-sm text-[#5B6B82] mb-6">{error}</p>
          <CTAButton href="/courses" variant="gradient">
            Browse All Courses
          </CTAButton>
        </div>
      ) : (
        <div>
          {/* Hero Header */}
          <section className="bg-gradient-to-b from-[#07152A] to-[#0D2C63] text-white py-14 sm:py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <nav className="flex items-center gap-2 text-xs text-blue-200/80 mb-6">
                <Link href="/" className="hover:text-white">Home</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link href="/courses" className="hover:text-white">Courses</Link>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-[#00A8F0] font-semibold line-clamp-1">{course.title}</span>
              </nav>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                <div className="lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#00A8F0] text-white">
                      {course.categoryName}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 border border-white/20">
                      {course.difficultyLevel}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300">
                      Training Mode: Online
                    </span>
                  </div>

                  <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-5xl leading-tight mb-4">
                    {course.title}
                  </h1>
                  <p className="text-sm sm:text-base text-blue-100/85 leading-relaxed mb-6">
                    {course.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-blue-100 mb-8">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#00A8F0]" />
                      {course.duration}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-[#00A8F0]" />
                      {course.mode}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#00A8F0]" />
                      {curriculum.length} Modules &bull;{' '}
                      {curriculum.reduce((sum, m) => sum + m.lessons.length, 0)} Lessons
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <CTAButton
                      variant="white"
                      size="lg"
                      onClick={() => openEnroll(course)}
                      icon={ArrowRight}
                    >
                      Enroll &amp; Reserve Batch
                    </CTAButton>
                    {user && (
                      <CTAButton
                        href={`/learn/courses/${course.slug}`}
                        variant="outline"
                        size="lg"
                        className="border-white text-white bg-transparent hover:bg-white hover:text-[#0B3A8C]"
                      >
                        Go to LMS Course Player
                      </CTAButton>
                    )}
                  </div>
                </div>

                {/* Pricing & Summary Box */}
                <div className="lg:col-span-5">
                  <div className="bg-white text-[#0A1A33] rounded-3xl overflow-hidden shadow-2xl border border-[#D8E8F8]">
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="w-full h-52 object-cover"
                    />
                    <div className="p-6">
                      <div className="flex items-baseline justify-between mb-4">
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-heading font-extrabold text-3xl text-[#0B3A8C]">
                            {formatCurrencyInr(course.price)}
                          </span>
                          {course.oldPrice && (
                            <span className="text-sm text-[#5B6B82] line-through">
                              {formatCurrencyInr(course.oldPrice)}
                            </span>
                          )}
                        </div>
                        {getDiscountPercent(course.price, course.oldPrice) > 0 && (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-md">
                            {getDiscountPercent(course.price, course.oldPrice)}% OFF
                          </span>
                        )}
                      </div>

                      <div className="space-y-2.5 text-xs text-[#5B6B82] mb-5">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#00A8F0] shrink-0" />
                          <span>Live sessions at 6:00 PM IST (100% Online)</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#00A8F0] shrink-0" />
                          <span>Authenticated LMS access with protected recordings</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#00A8F0] shrink-0" />
                          <span>Assignments, quizzes &amp; verifiable credential</span>
                        </div>
                      </div>

                      <CTAButton
                        variant="gradient"
                        size="lg"
                        fullWidth
                        onClick={() => openEnroll(course)}
                      >
                        Select Batch &amp; Enroll Now
                      </CTAButton>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Curriculum & Mentor Details */}
          <section className="py-16 bg-[#F8FBFE]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8 space-y-8">
                {/* Skills */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D8E8F8]">
                  <h2 className="font-heading font-bold text-2xl text-[#0A1A33] mb-4">
                    Skills &amp; Technologies Covered
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {course.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3.5 py-1.5 rounded-xl bg-[#EAF5FF] text-[#0B3A8C] text-xs font-semibold border border-[#CDE3FB]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Real Curriculum Modules from MongoDB */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#D8E8F8]">
                  <h2 className="font-heading font-bold text-2xl text-[#0A1A33] mb-5">
                    Structured Curriculum &amp; Modules
                  </h2>
                  <div className="space-y-4">
                    {curriculum.map((mod) => (
                      <div
                        key={mod._id}
                        className="rounded-2xl border border-[#D8E8F8] overflow-hidden"
                      >
                        <div className="p-4 sm:p-5 bg-[#F8FBFE] border-b border-[#E1ECF8]">
                          <h3 className="font-heading font-bold text-lg text-[#0B3A8C]">
                            {mod.title}
                          </h3>
                          {mod.description && (
                            <p className="text-xs text-[#5B6B82] mt-1">{mod.description}</p>
                          )}
                        </div>
                        <div className="divide-y divide-[#E1ECF8] bg-white">
                          {mod.lessons.map((lesson) => (
                            <div
                              key={lesson._id}
                              className="px-5 py-3.5 flex items-center justify-between gap-4 text-xs sm:text-sm"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                {lesson.isFreePreview ? (
                                  <PlayCircle className="w-4 h-4 text-[#00A8F0] shrink-0" />
                                ) : (
                                  <Lock className="w-4 h-4 text-[#5B6B82] shrink-0" />
                                )}
                                <span className="font-medium text-[#0A1A33] truncate">
                                  {lesson.title}
                                </span>
                              </div>
                              <span className="text-xs text-[#5B6B82] shrink-0">
                                {lesson.durationLabel}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Mentor Card & Batches */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-3xl p-6 border border-[#D8E8F8]">
                  <h3 className="font-heading font-bold text-xl text-[#0A1A33] mb-4">
                    Lead Cohort Mentor
                  </h3>
                  <div className="flex items-center gap-3.5 mb-4">
                    <img
                      src={
                        mentorObj?.avatarUrl ||
                        course.mentorAvatar ||
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'
                      }
                      alt={course.mentorName}
                      className="w-14 h-14 rounded-2xl object-cover border-2 border-[#00A8F0]"
                    />
                    <div>
                      <div className="font-heading font-bold text-lg text-[#0A1A33]">
                        {course.mentorName}
                      </div>
                      <div className="text-xs font-semibold text-[#1565C0]">
                        {course.mentorPedigree || mentorObj?.pedigree}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#5B6B82] leading-relaxed">
                    {mentorObj?.bio ||
                      'Senior engineering architect guiding live online cohorts, code reviews, and capstone defenses.'}
                  </p>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-[#D8E8F8]">
                  <h3 className="font-heading font-bold text-xl text-[#0A1A33] mb-3">
                    Upcoming Independent Batches
                  </h3>
                  <div className="space-y-2.5">
                    {course.batches.map((b) => (
                      <div
                        key={b.batchId}
                        className="p-3 rounded-xl bg-[#F8FBFE] border border-[#E1ECF8] flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#0B3A8C] block">{b.label}</span>
                          <span className="text-[#5B6B82]">{b.startDate}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-700 font-bold">
                          Open
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </PublicLayout>
  );
}
