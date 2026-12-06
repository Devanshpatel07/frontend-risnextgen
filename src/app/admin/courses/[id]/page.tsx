'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { AdminCourseWorkspace } from '@/admin/AdminCourseWorkspace';

export default function AdminCourseWorkspacePage() {
  const params = useParams<{ id: string }>();
  const courseId = String(params?.id || '');

  return courseId ? <AdminCourseWorkspace courseId={courseId} /> : null;
}
