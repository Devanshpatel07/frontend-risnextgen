'use client';

import React from 'react';
import { useModals } from '@/context/ModalContext';
import { EnrollModal } from '@/courses/EnrollModal';
import { CounselorModal } from './CounselorModal';

export function GlobalModalsHost() {
  const { isEnrollOpen, closeEnroll, selectedCourse, isCounselorOpen, closeCounselor } =
    useModals();

  return (
    <>
      <EnrollModal
        isOpen={isEnrollOpen}
        onClose={closeEnroll}
        selectedCourse={selectedCourse}
      />
      <CounselorModal isOpen={isCounselorOpen} onClose={closeCounselor} />
    </>
  );
}
