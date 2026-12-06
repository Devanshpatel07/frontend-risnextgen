'use client';

import React from 'react';
import Link from 'next/link';
import { Clock, ArrowUpRight, CheckCircle2, UserCheck } from 'lucide-react';
import { Course } from '@/types/lms';
import { CTAButton } from '@/components/CTAButton';
import { formatCurrencyInr, getDiscountPercent } from '@/utils/format';

interface CourseCardProps {
  course: Course;
  onEnroll?: (course: Course) => void;
  showPrice?: boolean;
}

export function CourseCard({ course, onEnroll, showPrice = true }: CourseCardProps) {
  const discountPercent = getDiscountPercent(course.price, course.oldPrice);

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-[#D8E8F8] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-[#1565C0]/12 hover:border-[#00A8F0]/60 overflow-hidden">
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        <img
          src={course.thumbnailUrl}
          alt={course.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1A33]/85 via-transparent to-black/20" />

        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white/95 text-[#0B3A8C] shadow-xs">
          {course.categoryName}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs font-medium">
          <div className="flex items-center gap-1.5 bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
            <span className="w-2 h-2 rounded-full bg-[#00A8F0] animate-pulse" />
            <span>{course.mode || '100% Online Live'}</span>
          </div>
          <div className="flex items-center gap-1 bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10">
            <Clock className="w-3.5 h-3.5 text-[#00A8F0]" />
            <span>{course.duration}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-5 sm:p-6">
        <div className="flex items-center justify-between text-xs mb-2.5">
          <div className="flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>{course.registrationStatus || 'Registration Open'}</span>
          </div>

          <span className="text-[11px] font-semibold text-[#0B3A8C] bg-[#EAF5FF] px-2 py-0.5 rounded-md">
            {course.difficultyLevel}
          </span>
        </div>

        <Link
          href={`/courses/${course.slug}`}
          className="font-heading font-bold text-xl text-[#0A1A33] group-hover:text-[#1565C0] transition-colors leading-snug line-clamp-2 mb-2"
        >
          {course.title}
        </Link>

        <p className="text-sm text-[#5B6B82] line-clamp-2 leading-relaxed mb-4">
          {course.description}
        </p>

        {/* Assigned Mentor Row */}
        <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F8FBFE] border border-[#E1ECF8] mb-4">
          {course.mentorAvatar ? (
            <img
              src={course.mentorAvatar}
              alt={course.mentorName}
              className="w-8 h-8 rounded-lg object-cover shrink-0 border border-[#D8E8F8]"
            />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-[#EAF5FF] text-[#0B3A8C] flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#0A1A33] truncate">{course.mentorName}</div>
            <div className="text-[11px] text-[#5B6B82] truncate">
              {course.mentorPedigree || 'Industry Mentor'}
            </div>
          </div>
        </div>

        {course.skills && course.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-5">
            {course.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#EAF5FF] text-[#0B3A8C] border border-[#CDE3FB]"
              >
                {skill}
              </span>
            ))}
            {course.skills.length > 3 && (
              <span className="text-[11px] font-medium px-1.5 py-0.5 text-[#5B6B82]">
                +{course.skills.length - 3} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4 border-t border-[#E1ECF8]">
          {showPrice && (
            <div className="flex items-baseline justify-between mb-4">
              <div className="flex items-baseline gap-2">
                <span className="font-heading font-bold text-2xl text-[#0A1A33]">
                  {formatCurrencyInr(course.price)}
                </span>
                {course.oldPrice && (
                  <span className="text-xs text-[#5B6B82] line-through">
                    {formatCurrencyInr(course.oldPrice)}
                  </span>
                )}
              </div>
              {discountPercent > 0 && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  {discountPercent}% OFF
                </span>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/courses/${course.slug}`}
              className="px-3 py-2.5 rounded-xl border border-[#D8E8F8] text-xs font-semibold text-[#0B3A8C] hover:bg-[#EAF5FF] hover:border-[#00A8F0]/40 transition-all text-center flex items-center justify-center gap-1"
            >
              <span>Explore Course</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#00A8F0]" />
            </Link>

            <CTAButton
              size="sm"
              variant="gradient"
              onClick={() => onEnroll?.(course)}
              className="w-full text-xs py-2.5"
            >
              Enroll Now
            </CTAButton>
          </div>
        </div>
      </div>
    </div>
  );
}
