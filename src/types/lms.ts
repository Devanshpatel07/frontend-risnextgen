export type UserRole = 'Student' | 'Admin' | 'SuperAdmin';

export interface User {
  id: string;
  _id?: string;
  fullName: string;
  email: string;
  phone?: string;
  role: UserRole;
  status: 'active' | 'suspended' | 'pending';
  studentCode?: string;
  avatarUrl?: string;
  headline?: string;
  bio?: string;
  location?: string;
  emailVerified: boolean;
  mfaEnabled: boolean;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface BatchOption {
  batchId: string;
  label: string;
  startDate: string;
  timing: string;
  seatsLimit: number;
  isOpen: boolean;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Mentor {
  _id: string;
  fullName: string;
  roleTitle: string;
  pedigree: string;
  education?: string;
  bio: string;
  avatarUrl?: string;
  skills: string[];
  linkedinUrl?: string;
  experienceYears?: number;
  isFeatured: boolean;
  isActive: boolean;
}

export interface Course {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  category: string | Category;
  categoryName: string;
  mentor?: string | Mentor;
  mentorName: string;
  mentorRole?: string;
  mentorPedigree?: string;
  mentorAvatar?: string;
  thumbnailUrl: string;
  duration: string;
  difficultyLevel: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  mode: string;
  liveTiming: string;
  scheduleType: string;
  price: number;
  oldPrice?: number;
  badge?: string;
  skills: string[];
  highlights: string[];
  outcomes: string[];
  isFeatured: boolean;
  isPublished: boolean;
  registrationOpen: boolean;
  registrationStatus: string;
  sequenceOrder: number;
  batches: BatchOption[];
  totalModulesCount: number;
  totalLessonsCount: number;
}

export interface LessonResource {
  title: string;
  fileUrl: string;
  fileType: 'pdf' | 'code' | 'doc' | 'link';
  fileSizeLabel?: string;
}

export interface LessonProgressState {
  lastPositionSeconds: number;
  watchedSeconds: number;
  isCompleted: boolean;
  personalNotes?: string;
}

export interface Lesson {
  _id: string;
  course: string | { _id: string; title: string; slug: string; categoryName?: string };
  module: string | { _id: string; title: string; order?: number };
  title: string;
  description?: string;
  order: number;
  durationSeconds: number;
  durationLabel: string;
  lessonType: 'recorded' | 'reading' | 'lab';
  videoAsset?: {
    _id: string;
    title: string;
    durationSeconds: number;
    durationLabel: string;
    thumbnailUrl?: string;
    speakerName?: string;
    recordedDateLabel?: string;
    watermarkEnabled?: boolean;
  };
  resources: LessonResource[];
  notesContent?: string;
  speakerName?: string;
  recordedDateLabel?: string;
  isFreePreview: boolean;
  progress?: LessonProgressState;
}

export interface CurriculumModule {
  _id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
}

export interface Enrollment {
  _id: string;
  student: string | User;
  course: Course;
  reservationId?: string;
  batchId: string;
  batchLabel: string;
  batchDate: string;
  paymentOption: 'emi' | 'full' | 'admin_granted';
  status: 'active' | 'pending' | 'completed' | 'cancelled' | 'suspended';
  progressPercent: number;
  completedLessonsCount: number;
  totalLearningSeconds: number;
  lastAccessedLesson?: string | { _id: string; title: string; durationLabel?: string };
  enrolledAt: string;
  completedAt?: string;
}

export interface LiveSession {
  _id: string;
  title: string;
  description?: string;
  course: Course | { _id: string; title: string; slug: string };
  batchId: string;
  batchLabel: string;
  mentorName?: string;
  instructorName?: string;
  scheduledAt: string;
  durationMinutes: number;
  timingLabel: string;
  platform: 'Zoom' | 'Google Meet' | 'RIS Live Room';
  meetingUrl: string;
  meetingPasscode?: string;
  status: 'scheduled' | 'live' | 'completed' | 'cancelled';
  myAttendance?: { status: string } | null;
}

export interface AssignmentItem {
  _id: string;
  title: string;
  description: string;
  instructions?: string;
  maxScore: number;
  dueDate: string;
  course: { _id: string; title: string; slug: string };
  mySubmission?: {
    _id: string;
    status: string;
    score?: number;
    feedback?: string;
    repoOrLinkUrl?: string;
    submissionText?: string;
    submittedAt: string;
  } | null;
  submissionsCount?: number;
}

export interface QuizItem {
  _id: string;
  title: string;
  description?: string;
  timeLimitMinutes: number;
  passingPercentage: number;
  maxAttempts: number;
  questionsCount: number;
  course: { _id: string; title: string; slug: string };
  attemptsCount?: number;
  bestScorePercent?: number | null;
  latestAttempt?: {
    percentage: number;
    passed: boolean;
    score: number;
    totalPoints: number;
  } | null;
}

export interface CertificateItem {
  _id: string;
  certificateCode: string;
  recipientName: string;
  courseTitle: string;
  completionPercent: number;
  issuedAt: string;
  status: 'issued' | 'revoked';
  student?: User;
  course?: Partial<Course>;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: string;
  actionUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AnnouncementItem {
  _id: string;
  title: string;
  content: string;
  audience: 'all' | 'course' | 'admins';
  priority: 'info' | 'important' | 'urgent';
  isPinned: boolean;
  publishedAt: string;
  course?: { _id: string; title: string };
}

export interface SupportTicketItem {
  _id: string;
  ticketCode: string;
  requesterName: string;
  requesterEmail: string;
  requesterPhone?: string;
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  messages: Array<{
    senderRole: string;
    senderName: string;
    body: string;
    createdAt: string;
  }>;
  createdAt: string;
}

export interface PlatformSettings {
  siteName: string;
  tagline: string;
  location: string;
  workModel: string;
  trainingMode: string;
  liveSessionTime: string;
  supportEmail: string;
  supportPhone: string;
  secondaryPhone: string;
  whatsappNumber: string;
  socialLinks: {
    linkedin: string;
    instagram: string;
    facebook: string;
  };
  features: {
    enableRazorpayPayments: boolean;
    enableSelfRegistration: boolean;
    enableAdminMfa: boolean;
    maintenanceMode: boolean;
  };
  verifiedStats: {
    industryExperts: number;
    learnersCount: number;
    hiringPartnersCount: number;
    programsCount: number;
  };
  hiringPartners: Array<{
    name: string;
    tier: string;
    industry: string;
  }>;
  publicMentors?: PublicMentorProfile[];
}

export interface PublicMentorProfile {
  _id?: string;
  fullName: string;
  roleTitle: string;
  pedigree: string;
  education?: string;
  bio: string;
  avatarUrl?: string;
  skills: string[];
  experienceYears?: number;
  isFeatured?: boolean;
}

export type VideoSourceType = 'youtube' | 'upload' | 'external';

export type PaymentStatus = 'pending' | 'paid' | 'captured' | 'failed' | 'refunded';

export interface BatchItem {
  _id?: string;
  course?: string;
  batchId: string;
  label: string;
  startDate: string;
  endDate?: string;
  timing: string;
  mode?: string;
  seatsLimit: number;
  enrolledCount?: number;
  isOpen: boolean;
}

export interface AdminCourseSummary extends Course {
  enrolledCount: number;
  avgProgress: number;
  revenue: number;
  batchesCount: number;
}

export interface PlaybackAuthorizationResponse {
  success: boolean;
  sourceType: VideoSourceType;
  youtubeVideoId?: string;
  playbackUrl?: string;
  expiresInSeconds?: number;
  durationSeconds?: number;
  resumePositionSeconds: number;
  watermarkText: string;
}

export interface StudentDetailResponse {
  success: boolean;
  student: User;
  summary: {
    coursesCount: number;
    overallProgress: number;
    totalPaid: number;
    certificatesCount: number;
  };
  enrollments: Enrollment[];
  lessonProgress: Array<{
    _id: string;
    course?: { _id: string; title: string };
    lesson?: { _id: string; title: string; durationLabel?: string };
    isCompleted: boolean;
    lastPositionSeconds: number;
    watchedSeconds: number;
    lastWatchedAt?: string;
  }>;
  submissions: Array<{
    _id: string;
    assignment?: { _id: string; title: string; maxScore: number };
    course?: { _id: string; title: string };
    status: string;
    score?: number;
    feedback?: string;
    submittedAt: string;
  }>;
  quizAttempts: Array<{
    _id: string;
    quiz?: { _id: string; title: string; passingPercentage: number };
    course?: { _id: string; title: string };
    score: number;
    totalPoints: number;
    percentage: number;
    passed: boolean;
    submittedAt: string;
  }>;
  certificates: CertificateItem[];
  attendance: Array<{
    _id: string;
    liveSession?: { _id: string; title: string; scheduledAt: string; timingLabel?: string };
    course?: { _id: string; title: string };
    status: string;
    remarks?: string;
  }>;
  payments: Array<{
    _id: string;
    receiptCode: string;
    course?: { _id: string; title: string };
    batchLabel: string;
    amount: number;
    currency?: string;
    baseAmountInr?: number;
    countryCode?: string;
    countryName?: string;
    paymentMode: string;
    status: PaymentStatus;
    gatewayName?: string;
    paidAt?: string;
    createdAt: string;
  }>;
  supportTickets: SupportTicketItem[];
}
