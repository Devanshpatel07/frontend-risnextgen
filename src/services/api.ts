export class ApiClientError extends Error {
  status: number;
  details?: unknown;
  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const API_BASE = '/api';

let inMemoryAccessToken: string | null = null;

export function setInMemoryToken(token: string | null) {
  inMemoryAccessToken = token;
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>)
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (inMemoryAccessToken && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include'
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      data?.message || data?.error || `Request failed (${res.status})`,
      data?.details
    );
  }
  return data as T;
}

export const ApiService = {
  // Public
  getPublicOverview: () => apiRequest('/public/overview'),
  getCategories: () => apiRequest('/public/categories'),
  getMentors: () => apiRequest('/public/mentors'),
  validateEmail: (email: string) =>
    apiRequest<{
      success: boolean;
      valid: boolean;
      email: string;
      domain: string;
      isGoogleMail: boolean;
      mxVerified: boolean;
    }>('/public/validate-email', { method: 'POST', body: JSON.stringify({ email }) }),
  submitContact: (payload: Record<string, unknown>) =>
    apiRequest('/public/contact', { method: 'POST', body: JSON.stringify(payload) }),
  submitCareerApplication: (payload: Record<string, unknown>) =>
    apiRequest('/public/careers/apply', { method: 'POST', body: JSON.stringify(payload) }),
  getCareerApplications: () => apiRequest('/public/careers/applications'),

  // Auth
  register: (payload: Record<string, unknown>) =>
    apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: Record<string, unknown>) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  verifyMfa: (payload: Record<string, unknown>) =>
    apiRequest('/auth/mfa/verify', { method: 'POST', body: JSON.stringify(payload) }),
  sendMfaEmailOtp: (challengeToken: string) =>
    apiRequest('/auth/mfa/email-otp', {
      method: 'POST',
      body: JSON.stringify({ challengeToken })
    }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  me: () => apiRequest('/auth/me'),
  updateProfile: (payload: Record<string, unknown>) =>
    apiRequest('/auth/me', { method: 'PATCH', body: JSON.stringify(payload) }),
  verifyEmail: (token: string) =>
    apiRequest('/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) }),
  sendVerificationOtp: (email: string) =>
    apiRequest('/auth/send-verification-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  verifyEmailOtp: (payload: { email: string; otp: string }) =>
    apiRequest('/auth/verify-email-otp', { method: 'POST', body: JSON.stringify(payload) }),
  resendVerification: () => apiRequest('/auth/resend-verification', { method: 'POST' }),
  forgotPassword: (email: string) =>
    apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (payload: { token: string; newPassword: string }) =>
    apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  setupMfa: () => apiRequest('/auth/mfa/setup', { method: 'POST' }),
  enableMfa: (code: string) =>
    apiRequest('/auth/mfa/enable', { method: 'POST', body: JSON.stringify({ code }) }),
  disableMfa: () => apiRequest('/auth/mfa/disable', { method: 'POST' }),

  // Courses
  getCourses: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : '';
    return apiRequest(`/courses${qs}`);
  },
  getCourseDetail: (idOrSlug: string) => apiRequest(`/courses/${idOrSlug}`),
  createCourse: (payload: Record<string, unknown>) =>
    apiRequest('/courses', { method: 'POST', body: JSON.stringify(payload) }),
  updateCourse: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/courses/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteCourse: (id: string) => apiRequest(`/courses/${id}`, { method: 'DELETE' }),
  uploadCourseImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest<{
      success: boolean;
      mediaId: string;
      imageUrl: string;
      filename: string;
      mimeType: string;
      size: number;
    }>('/courses/upload-image', {
      method: 'POST',
      body: formData
    });
  },

  // Enrollments & Payment Gateway
  createPaymentOrder: (payload: {
    courseId: string;
    batchId?: string;
    paymentOption?: 'emi' | 'full';
    currency?: string;
    countryCode?: string;
    countryName?: string;
    fullName?: string;
    email?: string;
    phone?: string;
  }) =>
    apiRequest<{
      success: boolean;
      paymentId: string;
      receiptCode: string;
      orderId: string;
      amount: number;
      baseAmountInr?: number;
      amountPaise: number;
      amountSubunits?: number;
      currency: string;
      keyId: string;
      mockMode: boolean;
      mockHint?: { paymentId: string; signature: string };
      batchLabel: string;
      batchDate: string;
      courseTitle: string;
    }>('/payments/create-order', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  verifyPayment: (payload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => apiRequest('/payments/verify', { method: 'POST', body: JSON.stringify(payload) }),
  markPaymentFailed: (payload: { orderId: string; reason?: string }) =>
    apiRequest('/payments/mark-failed', { method: 'POST', body: JSON.stringify(payload) }),

  reserveOrEnroll: (payload: Record<string, unknown>) =>
    apiRequest('/enrollments/reserve', { method: 'POST', body: JSON.stringify(payload) }),
  getMyEnrollments: () => apiRequest('/enrollments/me'),
  adminGrantEnrollment: (payload: Record<string, unknown>) =>
    apiRequest('/enrollments/admin-grant', { method: 'POST', body: JSON.stringify(payload) }),
  adminDeleteEnrollment: (id: string) => apiRequest(`/enrollments/${id}`, { method: 'DELETE' }),

  // Student Workspace & Lessons
  getStudentDashboard: () => apiRequest('/students/dashboard'),
  getCourseWorkspace: (idOrSlug: string) => apiRequest(`/lessons/course-workspace/${idOrSlug}`),
  getMyRecordings: () => apiRequest('/lessons/my-recordings'),
  authorizePlayback: (lessonId: string) =>
    apiRequest(`/lessons/${lessonId}/playback-token`, { method: 'POST' }),
  saveLessonProgress: (lessonId: string, payload: Record<string, unknown>) =>
    apiRequest(`/lessons/${lessonId}/progress`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),

  // Assignments & Quizzes
  getAssignments: (courseId?: string) =>
    apiRequest(`/assignments${courseId ? `?courseId=${courseId}` : ''}`),
  createAssignment: (payload: Record<string, unknown>) =>
    apiRequest('/assignments', { method: 'POST', body: JSON.stringify(payload) }),
  updateAssignment: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/assignments/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteAssignment: (id: string) => apiRequest(`/assignments/${id}`, { method: 'DELETE' }),
  submitAssignment: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/assignments/${id}/submit`, { method: 'POST', body: JSON.stringify(payload) }),
  listSubmissions: (params?: Record<string, string>) => {
    const qs = params ? `?${new URLSearchParams(params).toString()}` : '';
    return apiRequest(`/assignments/submissions/all${qs}`);
  },
  reviewSubmission: (submissionId: string, payload: Record<string, unknown>) =>
    apiRequest(`/assignments/submissions/${submissionId}/review`, {
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),

  getQuizzes: (courseId?: string) =>
    apiRequest(`/quizzes${courseId ? `?courseId=${courseId}` : ''}`),
  getQuizDetail: (id: string) => apiRequest(`/quizzes/${id}`),
  createQuiz: (payload: Record<string, unknown>) =>
    apiRequest('/quizzes', { method: 'POST', body: JSON.stringify(payload) }),
  deleteQuiz: (id: string) => apiRequest(`/quizzes/${id}`, { method: 'DELETE' }),
  submitQuizAttempt: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/quizzes/${id}/attempt`, { method: 'POST', body: JSON.stringify(payload) }),

  // Certificates
  getMyCertificates: () => apiRequest('/certificates/me'),
  verifyCertificate: (code: string) => apiRequest(`/certificates/verify/${encodeURIComponent(code)}`),
  listAllCertificates: () => apiRequest('/certificates'),
  issueCertificate: (payload: Record<string, unknown>) =>
    apiRequest('/certificates/issue', { method: 'POST', body: JSON.stringify(payload) }),
  revokeCertificate: (id: string, reason: string) =>
    apiRequest(`/certificates/${id}/revoke`, { method: 'PATCH', body: JSON.stringify({ reason }) }),

  // Live Sessions & Attendance
  listLiveSessions: (courseId?: string) =>
    apiRequest(`/live-sessions${courseId ? `?courseId=${courseId}` : ''}`),
  createLiveSession: (payload: Record<string, unknown>) =>
    apiRequest('/live-sessions', { method: 'POST', body: JSON.stringify(payload) }),
  updateLiveSession: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/live-sessions/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteLiveSession: (id: string) => apiRequest(`/live-sessions/${id}`, { method: 'DELETE' }),
  getSessionAttendance: (sessionId: string) =>
    apiRequest(`/live-sessions/${sessionId}/attendance`),
  markAttendance: (payload: Record<string, unknown>) =>
    apiRequest('/live-sessions/attendance', { method: 'POST', body: JSON.stringify(payload) }),
  listAllAttendance: () => apiRequest('/live-sessions/attendance/all'),

  // Payments
  listPayments: (status?: string) =>
    apiRequest(`/payments${status ? `?status=${status}` : ''}`),
  updatePaymentStatus: (id: string, status: string, notes?: string) =>
    apiRequest(`/payments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, notes })
    }),

  // Communications
  listAnnouncements: () => apiRequest('/communications/announcements'),
  createAnnouncement: (payload: Record<string, unknown>) =>
    apiRequest('/communications/announcements', { method: 'POST', body: JSON.stringify(payload) }),
  updateAnnouncement: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/communications/announcements/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteAnnouncement: (id: string) =>
    apiRequest(`/communications/announcements/${id}`, { method: 'DELETE' }),
  listNotifications: () => apiRequest('/communications/notifications'),
  markNotificationRead: (id: string) =>
    apiRequest(`/communications/notifications/${id}/read`, { method: 'PATCH' }),
  markAllNotificationsRead: () =>
    apiRequest('/communications/notifications/read-all', { method: 'POST' }),
  broadcastNotification: (payload: Record<string, unknown>) =>
    apiRequest('/communications/notifications/broadcast', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  listTickets: (status?: string) =>
    apiRequest(`/communications/tickets${status ? `?status=${status}` : ''}`),
  createTicket: (payload: Record<string, unknown>) =>
    apiRequest('/communications/tickets', { method: 'POST', body: JSON.stringify(payload) }),
  replyToTicket: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/communications/tickets/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Admin Console Endpoints
  getAdminAnalytics: () => apiRequest('/admin/analytics'),
  getAdminReports: () => apiRequest('/admin/reports'),
  listStudents: (params?: Record<string, string>) => {
    const filtered: Record<string, string> = {};
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        if (v && v !== 'all') filtered[k] = v;
      });
    }
    const qs = Object.keys(filtered).length > 0 ? `?${new URLSearchParams(filtered).toString()}` : '';
    return apiRequest(`/students${qs}`);
  },
  getStudentDetail: (id: string) => apiRequest(`/students/${id}/detail`),
  notifyStudent: (id: string, payload: { title: string; message: string; actionUrl?: string }) =>
    apiRequest(`/students/${id}/notify`, { method: 'POST', body: JSON.stringify(payload) }),
  verifyStudentEmail: (id: string) =>
    apiRequest(`/students/${id}`, { method: 'PATCH', body: JSON.stringify({ emailVerified: true }) }),
  updateStudent: (id: string, payload: Record<string, unknown>) =>
    apiRequest(`/students/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  suspendStudent: (id: string, suspend: boolean, reason?: string) =>
    apiRequest(`/students/${id}/suspend`, {
      method: 'PATCH',
      body: JSON.stringify({ suspend, reason })
    }),

  listAdminCategories: () => apiRequest('/admin/categories'),
  createCategory: (payload: Record<string, unknown>) =>
    apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),

  // Course Workspace Scoped Admin Endpoints (/api/admin/courses/:courseId/...)
  adminCourses: {
    list: (params?: Record<string, string>) => {
      const qs = params ? `?${new URLSearchParams(params).toString()}` : '';
      return apiRequest(`/admin/courses${qs}`);
    },
    getOverview: (courseId: string) => apiRequest(`/admin/courses/${courseId}`),
    updateOverview: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}`, { method: 'PATCH', body: JSON.stringify(payload) }),

    getCurriculum: (courseId: string) => apiRequest(`/admin/courses/${courseId}/curriculum`),
    createModule: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/modules`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    updateModule: (courseId: string, moduleId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/modules/${moduleId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      }),
    reorderModules: (courseId: string, ids: string[]) =>
      apiRequest(`/admin/courses/${courseId}/modules/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ ids })
      }),
    deleteModule: (courseId: string, moduleId: string) =>
      apiRequest(`/admin/courses/${courseId}/modules/${moduleId}`, { method: 'DELETE' }),

    createLesson: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/lessons`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    updateLesson: (courseId: string, lessonId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/lessons/${lessonId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      }),
    reorderLessons: (courseId: string, ids: string[], moduleId?: string) =>
      apiRequest(`/admin/courses/${courseId}/lessons/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ ids, moduleId })
      }),
    deleteLesson: (courseId: string, lessonId: string) =>
      apiRequest(`/admin/courses/${courseId}/lessons/${lessonId}`, { method: 'DELETE' }),

    listVideos: (courseId: string) => apiRequest(`/admin/courses/${courseId}/videos`),
    createVideo: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/videos`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    updateVideo: (courseId: string, videoId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/videos/${videoId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      }),
    deleteVideo: (courseId: string, videoId: string) =>
      apiRequest(`/admin/courses/${courseId}/videos/${videoId}`, { method: 'DELETE' }),

    listBatches: (courseId: string) => apiRequest(`/admin/courses/${courseId}/batches`),
    createBatch: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/batches`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    updateBatch: (courseId: string, batchId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/batches/${batchId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      }),
    deleteBatch: (courseId: string, batchId: string) =>
      apiRequest(`/admin/courses/${courseId}/batches/${batchId}`, { method: 'DELETE' }),

    listStudents: (courseId: string, batchId?: string) =>
      apiRequest(
        `/admin/courses/${courseId}/students${batchId && batchId !== 'all' ? `?batchId=${encodeURIComponent(batchId)}` : ''}`
      ),
    addStudent: (courseId: string, payload: { studentId: string; batchId: string }) =>
      apiRequest(`/admin/courses/${courseId}/students`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    removeStudent: (courseId: string, enrollmentId: string) =>
      apiRequest(`/admin/courses/${courseId}/students/${enrollmentId}`, { method: 'DELETE' }),

    listAssignments: (courseId: string) => apiRequest(`/admin/courses/${courseId}/assignments`),
    createAssignment: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/assignments`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    deleteAssignment: (courseId: string, assignmentId: string) =>
      apiRequest(`/admin/courses/${courseId}/assignments/${assignmentId}`, { method: 'DELETE' }),
    reviewSubmission: (courseId: string, submissionId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/submissions/${submissionId}/review`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      }),

    listQuizzes: (courseId: string) => apiRequest(`/admin/courses/${courseId}/quizzes`),
    createQuiz: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/quizzes`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    deleteQuiz: (courseId: string, quizId: string) =>
      apiRequest(`/admin/courses/${courseId}/quizzes/${quizId}`, { method: 'DELETE' }),

    listSessions: (courseId: string) => apiRequest(`/admin/courses/${courseId}/sessions`),
    createSession: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/sessions`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    updateSession: (courseId: string, sessionId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/sessions/${sessionId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      }),
    deleteSession: (courseId: string, sessionId: string) =>
      apiRequest(`/admin/courses/${courseId}/sessions/${sessionId}`, { method: 'DELETE' }),
    getSessionAttendance: (courseId: string, sessionId: string) =>
      apiRequest(`/admin/courses/${courseId}/sessions/${sessionId}/attendance`),
    markSessionAttendance: (courseId: string, sessionId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/sessions/${sessionId}/attendance`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),

    listCertificates: (courseId: string) => apiRequest(`/admin/courses/${courseId}/certificates`),
    issueCertificate: (courseId: string, payload: { studentId: string; completionPercent?: number }) =>
      apiRequest(`/admin/courses/${courseId}/certificates/issue`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    revokeCertificate: (courseId: string, certId: string, reason: string) =>
      apiRequest(`/admin/courses/${courseId}/certificates/${certId}/revoke`, {
        method: 'PATCH',
        body: JSON.stringify({ reason })
      }),

    listAnnouncements: (courseId: string) => apiRequest(`/admin/courses/${courseId}/announcements`),
    createAnnouncement: (courseId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/announcements`, {
        method: 'POST',
        body: JSON.stringify(payload)
      }),
    updateAnnouncement: (courseId: string, annId: string, payload: Record<string, unknown>) =>
      apiRequest(`/admin/courses/${courseId}/announcements/${annId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload)
      }),
    deleteAnnouncement: (courseId: string, annId: string) =>
      apiRequest(`/admin/courses/${courseId}/announcements/${annId}`, { method: 'DELETE' })
  },

  uploadLessonResource: (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest<{
      success: boolean;
      filename: string;
      fileUrl: string;
      fileSizeLabel: string;
    }>('/lessons/admin/upload-resource', { method: 'POST', body: fd });
  },
  uploadLessonVideo: (file: File) => {
    const fd = new FormData();
    fd.append('video', file);
    return apiRequest<{
      success: boolean;
      storageKey: string;
      privateSourceUrl: string;
      filename: string;
      mimeType: string;
      sizeBytes: number;
    }>('/lessons/admin/upload-video', { method: 'POST', body: fd });
  },

  getAdminSettings: () => apiRequest('/admin/settings'),
  updateAdminSettings: (payload: Record<string, unknown>) =>
    apiRequest('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),
  listAuditLogs: (page = 1) => apiRequest(`/admin/audit-logs?page=${page}`),
  updateCareerStatus: (id: string, status: string) =>
    apiRequest(`/admin/careers/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
};
