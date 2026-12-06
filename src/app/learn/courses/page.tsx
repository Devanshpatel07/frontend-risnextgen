'use client';

import React, { useEffect, useState } from 'react';
import { ApiService } from '@/services/api';
import { Enrollment } from '@/types/lms';
import { CTAButton } from '@/components/CTAButton';
import { EmptyStateBox } from '@/dashboard/DashboardCards';

export default function StudentCoursesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiService.getMyEnrollments()
      .then((res) => setEnrollments(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading font-bold text-3xl text-[#0A1A33]">My Courses</h1>
          <p className="text-sm text-[#5B6B82]">
            Access curriculum modules, video lessons, PDF resources, and notes.
          </p>
        </div>
        <CTAButton href="/courses" variant="outline" size="sm">
          Browse Catalog
        </CTAButton>
      </div>

      {loading ? (
        <div className="text-sm text-[#5B6B82]">Loading your enrolled courses...</div>
      ) : enrollments.length === 0 ? (
        <EmptyStateBox
          title="No Enrolled Courses"
          description="Enroll in an online cohort to unlock structured lessons and live classes."
          action={<CTAButton href="/courses" variant="gradient">Explore Courses</CTAButton>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((enr) => (
            <div key={enr._id} className="bg-white rounded-2xl border border-[#D8E8F8] overflow-hidden flex flex-col justify-between shadow-xs">
              <div>
                <img
                  src={enr.course.thumbnailUrl}
                  alt={enr.course.title}
                  className="w-full h-44 object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#EAF5FF] text-[#0B3A8C]">
                      {enr.course.categoryName}
                    </span>
                    <span className="text-[#00A8F0]">{enr.progressPercent}% Complete</span>
                  </div>
                  <h2 className="font-heading font-bold text-xl text-[#0A1A33] mb-2">
                    {enr.course.title}
                  </h2>
                  <p className="text-xs text-[#5B6B82] mb-4">
                    Batch: {enr.batchLabel} ({enr.batchDate}) &bull; Mentor: {enr.course.mentorName}
                  </p>
                  <div className="w-full h-2 bg-[#EAF5FF] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#0B3A8C] to-[#00A8F0]"
                      style={{ width: `${enr.progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="px-5 pb-5">
                <CTAButton
                  href={`/learn/courses/${enr.course.slug}`}
                  variant="gradient"
                  size="sm"
                  fullWidth
                >
                  Open Video Player &amp; Lessons
                </CTAButton>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
