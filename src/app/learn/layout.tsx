import React from 'react';
import { StudentLmsLayout } from '@/layouts/StudentLmsLayout';

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <StudentLmsLayout>{children}</StudentLmsLayout>;
}
