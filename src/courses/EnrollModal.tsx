'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  CreditCard,
  Calendar,
  AlertCircle,
  Lock,
  ArrowLeft,
  RefreshCw
} from 'lucide-react';
import { CTAButton } from '@/components/CTAButton';
import { ApiClientError, ApiService } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { CountryPhoneInput } from '@/components/CountryPhoneInput';
import { VerifiedEmailInput } from '@/components/VerifiedEmailInput';
import { Course } from '@/types/lms';
import { RESERVATION_BATCHES } from '@/utils/brandData';
import {
  ALL_COUNTRIES,
  CURRENCY_META,
  CountryOption,
  SupportedCurrency,
  convertInrPreview,
  detectDefaultCountry,
  formatCurrencyAmount
} from '@/utils/countries';
import { validateClientEmail } from '@/utils/validation';
import { formatCurrencyInr } from '@/utils/format';
import { submitWeb3Forms } from '@/utils/web3forms';

interface EnrollModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCourse: Course | null;
}

declare global {
  interface Window {
    Razorpay?: any;
  }
}

function loadRazorpayCheckoutScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

type OrderResponse = Awaited<ReturnType<typeof ApiService.createPaymentOrder>>;

export function EnrollModal({ isOpen, onClose, selectedCourse }: EnrollModalProps) {
  const { user, setSessionUser } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedBatchId, setSelectedBatchId] = useState(RESERVATION_BATCHES[0].id);
  const [paymentOption, setPaymentOption] = useState<'emi' | 'full'>('emi');
  const [country, setCountry] = useState<CountryOption>(ALL_COUNTRIES[0]);
  const [billingCurrency, setBillingCurrency] = useState<SupportedCurrency>(
    ALL_COUNTRIES[0].currency
  );
  const [currencyPinned, setCurrencyPinned] = useState(false);

  useEffect(() => {
    const detected = detectDefaultCountry();
    setCountry(detected);
    setBillingCurrency(detected.currency);
  }, []);

  const [step, setStep] = useState<'form' | 'auth' | 'checkout' | 'receipt'>('form');
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [authPassword, setAuthPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [retryBanner, setRetryBanner] = useState('');

  const [pendingOrder, setPendingOrder] = useState<OrderResponse | null>(null);
  const [receipt, setReceipt] = useState<{
    reservationId: string;
    receiptCode: string;
    amountPaid: number;
    currency: string;
    batchLabel: string;
    batchDate: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    ApiService.getCourses({ limit: '30' })
      .then((res) => {
        const list: Course[] = res.items || [];
        setCourses(list);
        if (selectedCourse?._id) {
          setCourseId(selectedCourse._id);
        } else if (list.length > 0 && !courseId) {
          setCourseId(list[0]._id);
        }
      })
      .catch(() => {});
  }, [isOpen, selectedCourse]);

  useEffect(() => {
    if (selectedCourse?._id) {
      setCourseId(selectedCourse._id);
    }
  }, [selectedCourse]);

  useEffect(() => {
    if (user) {
      setFullName((v) => v || user.fullName);
      setEmail((v) => v || user.email);
      setPhone((v) => v || user.phone || '');
    }
  }, [user]);

  const currentCourse = courses.find((c) => c._id === courseId) || selectedCourse || courses[0];

  const availableBatches =
    currentCourse?.batches && currentCourse.batches.length > 0
      ? currentCourse.batches
          .filter((b) => b.isOpen !== false)
          .map((b) => ({
            id: b.batchId,
            label: b.label,
            date: b.startDate
          }))
      : RESERVATION_BATCHES;

  const selectedBatch =
    availableBatches.find((b) => b.id === selectedBatchId) ||
    availableBatches[0] ||
    RESERVATION_BATCHES[0];

  useEffect(() => {
    if (availableBatches.length > 0 && !availableBatches.some((b) => b.id === selectedBatchId)) {
      setSelectedBatchId(availableBatches[0].id);
    }
  }, [courseId, availableBatches.length]);

  if (!isOpen) return null;

  const launchPaymentOrder = async () => {
    if (!currentCourse) return;
    setErrorMsg('');
    setRetryBanner('');
    setIsSubmitting(true);
    try {
      const orderRes = await ApiService.createPaymentOrder({
        courseId: currentCourse._id,
        batchId: selectedBatch.id,
        paymentOption,
        currency: billingCurrency,
        countryCode: country.iso,
        countryName: country.name,
        fullName,
        email,
        phone
      });
      setPendingOrder(orderRes);

      if (!orderRes.mockMode) {
        const loaded = await loadRazorpayCheckoutScript();
        if (loaded && window.Razorpay) {
          setIsSubmitting(false);
          const rzp = new window.Razorpay({
            key: orderRes.keyId,
            amount: orderRes.amountSubunits || orderRes.amountPaise,
            currency: orderRes.currency || 'INR',
            name: 'RIS NextGen',
            description: `${currentCourse.title} (${selectedBatch.label})`,
            order_id: orderRes.orderId,
            prefill: {
              name: fullName,
              email,
              contact: phone
            },
            theme: { color: '#0B3A8C' },
            handler: async (response: {
              razorpay_payment_id: string;
              razorpay_order_id: string;
              razorpay_signature: string;
            }) => {
              setIsSubmitting(true);
              try {
                const verifyRes = await ApiService.verifyPayment({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                });
                await submitWeb3Forms({
                  name: fullName,
                  email,
                  subject: `[Course Enrollment ${orderRes.receiptCode}] ${currentCourse.title}`,
                  formType: 'Course Purchase & Enrollment',
                  message: `Student enrolled in ${currentCourse.title} (${orderRes.batchLabel}: ${orderRes.batchDate}). Amount: ${orderRes.amount} ${orderRes.currency}.`,
                  extraFields: {
                    phone,
                    receipt_code: orderRes.receiptCode,
                    order_id: orderRes.orderId
                  }
                });
                setReceipt({
                  reservationId: verifyRes.enrollment?.reservationId || orderRes.receiptCode,
                  receiptCode: orderRes.receiptCode,
                  amountPaid: orderRes.amount,
                  currency: orderRes.currency,
                  batchLabel: orderRes.batchLabel,
                  batchDate: orderRes.batchDate
                });
                setStep('receipt');
              } catch (err: any) {
                setRetryBanner(
                  err?.message ||
                    'Payment verification could not be confirmed. No enrollment was activated.'
                );
                setStep('form');
              } finally {
                setIsSubmitting(false);
              }
            },
            modal: {
              ondismiss: async () => {
                await ApiService.markPaymentFailed({
                  orderId: orderRes.orderId,
                  reason: 'Checkout closed before payment completion'
                }).catch(() => {});
                setRetryBanner(
                  'Payment was cancelled before completion. No course access was activated — you can retry payment below.'
                );
                setStep('form');
              }
            }
          });
          rzp.open();
          return;
        }
      }

      // Gateway sandbox checkout UI when mockMode=true or script unavailable
      setStep('checkout');
    } catch (err: any) {
      if (err instanceof ApiClientError && err.status === 401) {
        setStep('auth');
      } else {
        setErrorMsg(err?.message || 'Unable to initiate payment order.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCourse) return;
    setErrorMsg('');
    setRetryBanner('');
    const clientCheck = validateClientEmail(email);
    if (!clientCheck.valid) {
      setErrorMsg(clientCheck.error || 'Please enter a valid Google / active email ID.');
      return;
    }
    if (!user) {
      setStep('auth');
      return;
    }
    await launchPaymentOrder();
  };

  const handleInlineAuthAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      if (authMode === 'register') {
        const res = await ApiService.register({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password: authPassword
        });
        setSessionUser(res.user, res.accessToken);
        await submitWeb3Forms({
          name: fullName.trim(),
          email: email.trim(),
          subject: `[Enrollment Signup & Email OTP] ${fullName.trim()}`,
          formType: 'Checkout Registration & Email OTP Alert',
          message: `New student registered during checkout (${email.trim()}). Email verification OTP dispatched via backend SMTP.`,
          extraFields: {
            phone: phone.trim(),
            course: currentCourse?.title
          }
        });
      } else {
        const res = await ApiService.login({
          email: email.trim(),
          password: authPassword
        });
        if (res.mfaRequired) {
          throw new Error('Admin/MFA accounts should sign in via the login page first.');
        }
        setSessionUser(res.user, res.accessToken);
      }
      await launchPaymentOrder();
    } catch (err: any) {
      if (err instanceof ApiClientError && err.status === 409 && authMode === 'register') {
        setAuthMode('login');
        setErrorMsg('An account with this email already exists. Enter your password to sign in and pay.');
      } else {
        setErrorMsg(err?.message || 'Authentication failed. Please check your credentials.');
      }
      setIsSubmitting(false);
    }
  };

  const handleSandboxConfirmSuccess = async () => {
    if (!pendingOrder?.mockHint) return;
    setIsSubmitting(true);
    setErrorMsg('');
    try {
      const verifyRes = await ApiService.verifyPayment({
        razorpay_order_id: pendingOrder.orderId,
        razorpay_payment_id: pendingOrder.mockHint.paymentId,
        razorpay_signature: pendingOrder.mockHint.signature
      });
      await submitWeb3Forms({
        name: fullName,
        email,
        subject: `[Course Enrollment ${pendingOrder.receiptCode}] ${pendingOrder.courseTitle}`,
        formType: 'Course Enrollment Confirmation',
        message: `Student enrolled in ${pendingOrder.courseTitle} (${pendingOrder.batchLabel}: ${pendingOrder.batchDate}). Amount: ${pendingOrder.amount} ${pendingOrder.currency}.`,
        extraFields: {
          phone,
          receipt_code: pendingOrder.receiptCode,
          order_id: pendingOrder.orderId
        }
      });
      setReceipt({
        reservationId: verifyRes.enrollment?.reservationId || pendingOrder.receiptCode,
        receiptCode: pendingOrder.receiptCode,
        amountPaid: pendingOrder.amount,
        currency: pendingOrder.currency,
        batchLabel: pendingOrder.batchLabel,
        batchDate: pendingOrder.batchDate
      });
      setStep('receipt');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Payment signature verification failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSandboxCancelOrFail = async () => {
    if (pendingOrder) {
      await ApiService.markPaymentFailed({
        orderId: pendingOrder.orderId,
        reason: 'Payment cancelled or declined at checkout'
      }).catch(() => {});
    }
    setPendingOrder(null);
    setRetryBanner(
      'Payment failed or was cancelled. No active enrollment was created — review your details and retry payment when ready.'
    );
    setStep('form');
  };

  const handleClose = () => {
    setReceipt(null);
    setPendingOrder(null);
    setErrorMsg('');
    setRetryBanner('');
    setAuthPassword('');
    setStep('form');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0A1A33]/70 backdrop-blur-sm"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-xl border border-[#D8E8F8] overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B3A8C] p-5 sm:p-6 text-white relative">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close reservation modal"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/15 text-white mb-2">
            <Sparkles className="w-3 h-3 text-[#00A8F0]" />
            <span>Fast-Track Cohort Admission</span>
          </div>
          <h3 className="font-heading font-bold text-xl sm:text-2xl">
            {step === 'auth'
              ? 'Verify Your Student Account'
              : step === 'checkout'
                ? 'Complete Razorpay Payment (INR)'
                : step === 'receipt'
                  ? 'Enrollment Confirmed'
                  : 'Reserve Your Cohort Seat'}
          </h3>
          <p className="text-xs sm:text-sm text-blue-100/85 mt-1">
            {step === 'auth'
              ? 'Sign in or create your student account so we can unlock your course right after payment.'
              : step === 'checkout'
                ? 'Course access activates automatically once Razorpay confirms your payment signature.'
                : 'Select your preferred batch date below. Enrollments save directly into your LMS profile.'}
          </p>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1">
          {step === 'receipt' && receipt ? (
            <div className="text-center py-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-3">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="font-heading font-bold text-2xl text-[#0A1A33] mb-1">
                Payment Verified &amp; Seat Confirmed!
              </h4>
              <p className="text-xs text-[#5B6B82] mb-5">
                Receipt emailed and course unlocked immediately in your Student LMS portal.
              </p>

              <div className="p-4 rounded-xl bg-[#F8FBFE] border border-[#D8E8F8] text-left max-w-md mx-auto mb-5 space-y-2.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#E1ECF8]">
                  <span className="text-[#5B6B82]">Receipt / Reservation ID:</span>
                  <span className="font-mono font-bold text-[#0B3A8C]">
                    {receipt.receiptCode}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6B82]">Student Name:</span>
                  <span className="font-semibold text-[#0A1A33]">{fullName}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#5B6B82] shrink-0">Program:</span>
                  <span className="font-semibold text-[#0A1A33] text-right line-clamp-1">
                    {currentCourse?.title}
                  </span>
                </div>
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#EAF5FF] border border-[#00A8F0]/40">
                  <span className="font-bold text-[#0B3A8C] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#00A8F0]" />
                    Confirmed Batch:
                  </span>
                  <span className="font-bold text-[#0B3A8C]">
                    {receipt.batchLabel}: {receipt.batchDate}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6B82]">Amount Paid:</span>
                  <span className="font-bold text-emerald-700">
                    {formatCurrencyAmount(receipt.amountPaid, receipt.currency)} ({receipt.currency} Paid)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6B82]">Payment Mode:</span>
                  <span className="font-semibold text-[#0A1A33]">
                    {paymentOption === 'emi' ? 'Zero-Cost EMI' : 'One-Time Payment'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <CTAButton href="/learn" variant="gradient" size="md" onClick={handleClose}>
                  Open Student LMS
                </CTAButton>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-5 py-2.5 rounded-xl border border-[#D8E8F8] text-xs font-semibold text-[#5B6B82] hover:bg-slate-50 cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : step === 'auth' ? (
            <form onSubmit={handleInlineAuthAndPay} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex rounded-xl border border-[#D8E8F8] p-1 bg-slate-50 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setAuthMode('register')}
                  className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-[#0B3A8C] text-white'
                      : 'text-[#5B6B82] hover:text-[#0A1A33]'
                  }`}
                >
                  Create Student Account
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode('login')}
                  className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-[#0B3A8C] text-white'
                      : 'text-[#5B6B82] hover:text-[#0A1A33]'
                  }`}
                >
                  Sign In Existing Account
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#F8FBFE] border border-[#D8E8F8] text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#5B6B82]">Student:</span>
                  <span className="font-semibold text-[#0A1A33]">{fullName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5B6B82]">Email:</span>
                  <span className="font-semibold text-[#0A1A33]">{email}</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A1A33] mb-1">
                  {authMode === 'register' ? 'Set LMS Account Password *' : 'Account Password *'}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 8 characters"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8E8F8] text-sm focus:ring-2 focus:ring-[#00A8F0] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setStep('form');
                  }}
                  className="px-4 py-2.5 rounded-xl border border-[#D8E8F8] text-xs font-semibold text-[#5B6B82] hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
                <CTAButton
                  type="submit"
                  variant="gradient"
                  size="md"
                  disabled={isSubmitting}
                  className="flex-1"
                >
                  {isSubmitting
                    ? 'Verifying...'
                    : authMode === 'register'
                      ? 'Create Account & Continue to Payment'
                      : 'Sign In & Continue to Payment'}
                </CTAButton>
              </div>
            </form>
          ) : step === 'checkout' && pendingOrder ? (
            <div className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#F8FBFE] border border-[#D8E8F8] space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#0B3A8C] flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Razorpay INR Checkout {pendingOrder.mockMode ? '(Sandbox Mode)' : ''}
                  </span>
                  <span className="font-mono text-[11px] text-[#5B6B82]">
                    {pendingOrder.orderId}
                  </span>
                </div>
                <div className="pt-2 border-t border-[#E1ECF8] flex items-center justify-between gap-2">
                  <span className="text-[#5B6B82]">Course</span>
                  <span className="font-semibold text-[#0A1A33] text-right">
                    {pendingOrder.courseTitle}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#5B6B82]">Selected Cohort</span>
                  <span className="font-semibold text-[#0A1A33]">
                    {pendingOrder.batchLabel} ({pendingOrder.batchDate})
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E1ECF8]">
                  <span className="font-bold text-[#0A1A33] text-sm">Server-Verified Total</span>
                  <span className="font-heading font-bold text-xl text-[#0B3A8C]">
                    {formatCurrencyAmount(pendingOrder.amount, pendingOrder.currency)}{' '}
                    <span className="text-xs font-normal text-[#5B6B82]">
                      ({pendingOrder.currency})
                    </span>
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                Enrollment will only be activated after server-side HMAC signature verification confirms payment.
              </div>

              <div className="space-y-2.5">
                <CTAButton
                  type="button"
                  variant="gradient"
                  size="lg"
                  fullWidth
                  disabled={isSubmitting}
                  onClick={handleSandboxConfirmSuccess}
                >
                  {isSubmitting
                    ? 'Verifying Signature...'
                    : `Pay ${formatCurrencyAmount(pendingOrder.amount, pendingOrder.currency)} (${pendingOrder.currency}) Now`}
                </CTAButton>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleSandboxCancelOrFail}
                  className="w-full py-2.5 rounded-xl border border-rose-200 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  Cancel / Simulate Payment Failure
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="space-y-4">
              {retryBanner && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-start gap-2">
                  <RefreshCw className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                  <span>{retryBanner}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#0A1A33] uppercase tracking-wider mb-1">
                  Selected Program
                </label>
                <select
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-[#D8E8F8] bg-slate-50 text-sm font-semibold text-[#0A1A33] focus:ring-2 focus:ring-[#00A8F0] focus:outline-none cursor-pointer"
                >
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title} — {formatCurrencyInr(c.price)}
                    </option>
                  ))}
                </select>
              </div>

              {currentCourse && (
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#EAF5FF] border border-[#CBE5FC]">
                  <div>
                    <span className="text-xs text-[#5B6B82] block">
                      Cohort Fee ({country.name} &bull; {billingCurrency})
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="font-heading font-bold text-2xl text-[#0B3A8C]">
                        {formatCurrencyAmount(
                          convertInrPreview(currentCourse.price, billingCurrency),
                          billingCurrency
                        )}
                      </span>
                      {currentCourse.oldPrice && (
                        <span className="text-xs text-[#5B6B82] line-through">
                          {formatCurrencyAmount(
                            convertInrPreview(currentCourse.oldPrice, billingCurrency),
                            billingCurrency
                          )}
                        </span>
                      )}
                    </div>
                    {billingCurrency !== 'INR' && (
                      <span className="text-[11px] text-[#5B6B82]">
                        Base price: {formatCurrencyInr(currentCourse.price)} &bull; International Cards Accepted
                      </span>
                    )}
                  </div>
                  <div className="text-right space-y-1">
                    <select
                      aria-label="Billing Currency"
                      value={billingCurrency}
                      onChange={(e) => {
                        setCurrencyPinned(true);
                        setBillingCurrency(e.target.value as SupportedCurrency);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-[#CBE5FC] bg-white text-xs font-bold text-[#0B3A8C] cursor-pointer"
                    >
                      {Object.values(CURRENCY_META).map((cur) => (
                        <option key={cur.code} value={cur.code}>
                          {cur.code} ({cur.symbol.trim()})
                        </option>
                      ))}
                    </select>
                    <span className="text-[11px] text-[#1565C0] block">
                      EMI from{' '}
                      {formatCurrencyAmount(
                        convertInrPreview(Math.round(currentCourse.price / 12), billingCurrency),
                        billingCurrency
                      )}
                      /mo
                    </span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0A1A33] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D8E8F8] text-sm focus:ring-2 focus:ring-[#00A8F0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0A1A33] mb-1">
                    Phone / WhatsApp (All Countries) *
                  </label>
                  <CountryPhoneInput
                    required
                    value={phone}
                    onChange={(fullVal, nextCountry) => {
                      setPhone(fullVal);
                      setCountry(nextCountry);
                      if (!currencyPinned) {
                        setBillingCurrency(nextCountry.currency);
                      }
                    }}
                    onCountryChange={(nextCountry) => {
                      setCountry(nextCountry);
                      if (!currencyPinned) {
                        setBillingCurrency(nextCountry.currency);
                      }
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0A1A33] mb-1">
                  Google / Active Email Address *
                </label>
                <VerifiedEmailInput
                  required
                  value={email}
                  onChange={setEmail}
                  placeholder="yourname@gmail.com"
                />
              </div>

              {/* Cohort Batch Selection (Preserved 3 Batch Cards Layout) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-[#0A1A33]">
                    Select Cohort Timing
                  </label>
                  <span className="text-[11px] text-[#00A8F0] font-semibold">
                    Live 6:00 PM IST (Online)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                  {availableBatches.map((batch) => {
                    const isSelected = selectedBatchId === batch.id;
                    return (
                      <button
                        key={batch.id}
                        type="button"
                        onClick={() => setSelectedBatchId(batch.id)}
                        className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'border-[#00A8F0] bg-[#EAF5FF] text-[#0B3A8C] font-bold ring-1 ring-[#00A8F0]'
                            : 'border-[#D8E8F8] bg-white text-[#5B6B82] hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider">
                            {batch.label}
                          </span>
                          {isSelected ? (
                            <CheckCircle2 className="w-4 h-4 text-[#00A8F0]" />
                          ) : (
                            <span className="w-4 h-4 rounded-full border border-[#D8E8F8]" />
                          )}
                        </div>
                        <span className="text-xs font-bold text-[#0A1A33]">{batch.date}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Options */}
              <div>
                <label className="block text-xs font-semibold text-[#0A1A33] mb-1">
                  Preferred Payment Mode
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentOption('emi')}
                    className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                      paymentOption === 'emi'
                        ? 'border-[#1565C0] bg-[#EAF5FF] text-[#0B3A8C] font-bold'
                        : 'border-[#D8E8F8] text-[#5B6B82]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold mb-0.5">
                      <CreditCard className="w-3.5 h-3.5 text-[#1565C0]" />
                      <span>Zero-Cost EMI</span>
                    </div>
                    <span>Pay in 6, 9 or 12 installments</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentOption('full')}
                    className={`p-3 rounded-xl border text-left text-xs cursor-pointer ${
                      paymentOption === 'full'
                        ? 'border-[#1565C0] bg-[#EAF5FF] text-[#0B3A8C] font-bold'
                        : 'border-[#D8E8F8] text-[#5B6B82]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold mb-0.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#00A8F0]" />
                      <span>One-Time Payment</span>
                    </div>
                    <span>Extra ₹2,000 instant discount</span>
                  </button>
                </div>
              </div>

              <CTAButton
                type="submit"
                variant="gradient"
                size="lg"
                fullWidth
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Initiating Payment...'
                  : retryBanner
                    ? 'Retry Payment & Enroll'
                    : 'Confirm Reservation & Proceed'}
              </CTAButton>

              <div className="flex items-center justify-center gap-3 text-[11px] text-[#5B6B82]">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  100% Online Live Support
                </span>
                <span>&bull;</span>
                <span>7-day refund policy</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
