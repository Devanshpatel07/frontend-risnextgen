'use client';

import React, { createContext, useContext, useState } from 'react';
import { Course } from '@/types/lms';

interface ModalContextValue {
  isEnrollOpen: boolean;
  isCounselorOpen: boolean;
  selectedCourse: Course | null;
  openEnroll: (course?: Course | null) => void;
  closeEnroll: () => void;
  openCounselor: () => void;
  closeCounselor: () => void;
}

const ModalContext = createContext<ModalContextValue | undefined>(undefined);

export function ModalProvider({ children }: { children: React.ReactNode }) {
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [isCounselorOpen, setIsCounselorOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const openEnroll = (course: Course | null = null) => {
    setSelectedCourse(course);
    setIsEnrollOpen(true);
  };

  const closeEnroll = () => {
    setIsEnrollOpen(false);
  };

  const openCounselor = () => {
    setIsCounselorOpen(true);
  };

  const closeCounselor = () => {
    setIsCounselorOpen(false);
  };

  return (
    <ModalContext.Provider
      value={{
        isEnrollOpen,
        isCounselorOpen,
        selectedCourse,
        openEnroll,
        closeEnroll,
        openCounselor,
        closeCounselor
      }}
    >
      {children}
    </ModalContext.Provider>
  );
}

export function useModals() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('useModals must be used inside ModalProvider');
  return ctx;
}
