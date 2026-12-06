'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { VideoPlayerWorkspace } from '@/student/VideoPlayerWorkspace';

export default function LearnCoursePlayerPage() {
  const params = useParams();
  const slug = String(params?.slug || '');
  const [lessonParam, setLessonParam] = useState<string | undefined>(undefined);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('lesson');
    if (q) setLessonParam(q);
  }, []);

  return <VideoPlayerWorkspace courseSlug={slug} initialLessonId={lessonParam} />;
}
