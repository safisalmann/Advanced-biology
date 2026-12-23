import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Lock,
  LogIn,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ExamDoc, ExamResultDoc } from '../types';
import {
  computeExamScore,
  formatCountdown,
  formatDateTimeBn,
  formatDurationCompact,
  getExamWindowLabel,
  getExamWindowStatus,
  toBanglaOptionLabel,
} from '../lib/examUtils';
import { fetchMyResults, fetchPublishedExams, submitExamResult } from '../lib/firestoreService';
import { formatAuthErrorBn, signInWithGoogle } from '../lib/firebase';

interface ExamSectionProps {
  user: User | null;
  authReady: boolean;
}

type StudentTab = 'exams' | 'my-results';

interface CompletedSession {
  exam: ExamDoc;
  studentName: string;
  rollNumber: string;
  answers: number[];
  score: number;
  maxScore: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  negativeMarks: number;
  timeTakenSeconds: number;
  autoSubmitted: boolean;
  savedToCloud: boolean;
  saveError?: string;
}

export const ExamSection: React.FC<ExamSectionProps> = ({ user, authReady }) => {
  const [tab, setTab] = useState<StudentTab>('exams');
  const [exams, setExams] = useState<ExamDoc[]>([]);
  const [myResults, setMyResults] = useState<ExamResultDoc[]>([]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [loadingResults, setLoadingResults] = useState(false);
  const [examError, setExamError] = useState('');
  const [nowTick, setNowTick] = useState(() => Date.now());

  // Pre-exam entry modal/panel
  const [selectedExam, setSelectedExam] = useState<ExamDoc | null>(null);
  const [studentName, setStudentName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [entryError, setEntryError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Active exam runner state
  const [activeExam, setActiveExam] = useState<ExamDoc | null>(null);
  const [activeName, setActiveName] = useState('');
  const [activeRoll, setActiveRoll] = useState('');
  const [answers, setAnswers] = useState<number[]>([]);
  const [currentQIdx, setCurrentQIdx] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const submittedRef = useRef(false);

  // Completed exam review
  const [completed, setCompleted] = useState<CompletedSession | null>(null);

  // Ended exam public answer key review (non-submittable)
  const [reviewOnlyExam, setReviewOnlyExam] = useState<ExamDoc | null>(null);

  const loadExams = useCallback(async () => {
    setLoadingExams(true);
    setExamError('');
    try {
      const list = await fetchPublishedExams();
      setExams(list);
    } catch {
      setExamError('পরীক্ষার তালিকা লোড করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setLoadingExams(false);
    }
  }, []);

  const loadMyResults = useCallback(async () => {
    if (!user) {
      setMyResults([]);
      return;
    }
    setLoadingResults(true);
    try {
      const list = await fetchMyResults();
      setMyResults(list);
    } catch {
      // handled gracefully
    } finally {
      setLoadingResults(false);
    }
  }, [user]);

  useEffect(() => {
    void loadExams();
  }, [loadExams]);

  useEffect(() => {
    if (authReady && user) {
      void loadMyResults();
      if (!studentName && user.displayName) {
        setStudentName(user.displayName);
      }
    }
  }, [authReady, user, loadMyResults, studentName]);

  // Refresh clock every 30s so exam status windows transition cleanly
  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Warn before accidentally leaving during active exam
  useEffect(() => {
    if (!activeExam) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [activeExam]);

  // Student view hides exams expired > 7 days after endTime
  const visibleExams = useMemo(() => {
    return exams
      .map((exam) => ({
        exam,
        status: getExamWindowStatus(exam, nowTick),
      }))
      .filter((item) => item.status !== 'expired');
  }, [exams, nowTick]);

  const finishExam = useCallback(
    async (autoSubmitted: boolean) => {
      if (!activeExam || submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      setConfirmSubmitOpen(false);

      const snapshotAnswers = [...answers];
      const elapsedSeconds = Math.max(
        1,
        Math.min(activeExam.durationMinutes * 60, Math.round((Date.now() - startedAtMs) / 1000)),
      );
      const breakdown = computeExamScore(
        activeExam.questions,
        snapshotAnswers,
        activeExam.negativeMarking,
        activeExam.negativeMarkValue,
      );

      let savedToCloud = false;
      let saveError: string | undefined;

      try {
        await submitExamResult({
          exam: activeExam,
          studentName: activeName,
          rollNumber: activeRoll,
          score: breakdown.score,
          maxScore: breakdown.maxScore,
          correctCount: breakdown.correctCount,
          wrongCount: breakdown.wrongCount,
          unansweredCount: breakdown.unansweredCount,
          negativeMarks: breakdown.negativeMarks,
          answers: snapshotAnswers,
          timeTakenSeconds: elapsedSeconds,
          autoSubmitted,
        });
        savedToCloud = true;
        void loadMyResults();
      } catch (err) {
        saveError =
          err instanceof Error
            ? 'ফলাফল ক্লাউডে সংরক্ষণ করতে সমস্যা হয়েছে, তবে আপনার স্কোর নিচে দেখানো হলো।'
            : 'ফলাফল সংরক্ষণে ত্রুটি হয়েছে।';
      }

      setCompleted({
        exam: activeExam,
        studentName: activeName,
        rollNumber: activeRoll,
        answers: snapshotAnswers,
        ...breakdown,
        timeTakenSeconds: elapsedSeconds,
        autoSubmitted,
        savedToCloud,
        saveError,
      });
      setActiveExam(null);
      setSubmitting(false);
      document.getElementById('exams')?.scrollIntoView({ behavior: 'smooth' });
    },
    [activeExam, answers, startedAtMs, activeName, activeRoll, loadMyResults],
  );

  // Active exam countdown timer with auto-submit
  useEffect(() => {
    if (!activeExam) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void finishExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeExam, finishExam]);

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setEntryError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setEntryError(formatAuthErrorBn(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleStartExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedExam) return;
    if (!user) {
      setEntryError('ফলাফল নিরাপদে সংরক্ষণ করতে আগে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।');
      return;
    }
    const cleanName = studentName.trim();
    const cleanRoll = rollNumber.trim();
    if (cleanName.length < 2) {
      setEntryError('আপনার পূর্ণ নাম লিখুন (কমপক্ষে ২ অক্ষর)।');
      return;
    }
    if (cleanRoll.length < 1) {
      setEntryError('আপনার রোল নম্বর লিখুন।');
      return;
    }

    submittedRef.current = false;
    setActiveExam(selectedExam);
    setActiveName(cleanName);
    setActiveRoll(cleanRoll);
    setAnswers(new Array(selectedExam.questions.length).fill(-1));
    setCurrentQIdx(0);
    setRemainingSeconds(selectedExam.durationMinutes * 60);
    setStartedAtMs(Date.now());
    setSelectedExam(null);
    setCompleted(null);
    setReviewOnlyExam(null);
    setEntryError('');
    document.getElementById('exams')?.scrollIntoView({ behavior: 'smooth' });
  };

  // LOCK-ON-SELECT: once chosen, student CANNOT change their answer
  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    setAnswers((prev) => {
      if (prev[questionIndex] !== -1) {
        return prev; // Already locked!
      }
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
  };

  const answeredCount = answers.filter((a) => a !== -1).length;

  // ---------- ACTIVE EXAM RUNNER VIEW ----------
  if (activeExam) {
    const q = activeExam.questions[currentQIdx];
    const picked = answers[currentQIdx] ?? -1;
    const isLocked = picked !== -1;
    const isLowTime = remainingSeconds <= 60;

    return (
      <section id="exams" className="py-10 sm:py-14 bg-slate-100 border-y border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          {/* Sticky compact runner bar */}
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm mb-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  {activeExam.title}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {activeName} · রোল: {activeRoll} · উত্তর: {answeredCount}/{activeExam.questions.length}
                </p>
              </div>
              <div
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 font-mono text-sm font-semibold tabular-nums shrink-0 ${
                  isLowTime
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                }`}
              >
                <Clock className="h-4 w-4 shrink-0" />
                <span>{formatCountdown(remainingSeconds)}</span>
              </div>
            </div>

            {activeExam.negativeMarking && (
              <p className="mt-2.5 text-xs text-rose-700">
                নেগেটিভ মার্কিং চালু: প্রতিটি ভুল উত্তরে <span className="tabular-nums font-semibold">-{activeExam.negativeMarkValue}</span> কাটা যাবে · অপশন একবার সিলেক্ট করলে পরিবর্তন করা যাবে না।
              </p>
            )}
          </div>

          {/* Question card */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-7 shadow-sm">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <span className="text-sm font-semibold text-emerald-800 tabular-nums">
                প্রশ্ন {currentQIdx + 1} / {activeExam.questions.length}
              </span>
              {isLocked ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                  <Lock className="h-3.5 w-3.5" />
                  উত্তর লক করা হয়েছে
                </span>
              ) : (
                <span className="text-xs text-slate-500">সঠিক অপশনে ট্যাপ করুন</span>
              )}
            </div>

            <h3 className="mt-5 text-lg sm:text-xl font-semibold text-slate-900 leading-relaxed">
              {q.question}
            </h3>

            <div className="mt-6 space-y-3">
              {q.options.map((opt, oIdx) => {
                const isSelected = picked === oIdx;
                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleSelectOption(currentQIdx, oIdx)}
                    className={`w-full min-h-[52px] flex items-center gap-3.5 rounded-xl border px-4 py-3 text-left text-sm sm:text-base transition cursor-pointer disabled:cursor-not-allowed ${
                      isSelected
                        ? 'border-emerald-800 bg-emerald-50 text-emerald-950 font-semibold'
                        : isLocked
                          ? 'border-slate-200 bg-slate-50 text-slate-400'
                          : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-700 hover:bg-emerald-50/40 active:scale-[0.99]'
                    }`}
                  >
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                        isSelected
                          ? 'bg-emerald-800 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {toBanglaOptionLabel(oIdx)}
                    </span>
                    <span className="flex-1 leading-snug">{opt}</span>
                    {isSelected && <Lock className="h-4 w-4 text-emerald-800 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {isLocked && (
              <p className="mt-4 text-xs text-slate-500">
                নিয়ম অনুযায়ী এই প্রশ্নের উত্তর লক করা হয়েছে এবং পরিবর্তন করা যাবে না। পরবর্তী প্রশ্নে যান।
              </p>
            )}

            {/* Navigation controls */}
            <div className="mt-7 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentQIdx === 0}
                onClick={() => setCurrentQIdx((i) => Math.max(0, i - 1))}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>পূর্ববর্তী</span>
              </button>

              {currentQIdx < activeExam.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentQIdx((i) => Math.min(activeExam.questions.length - 1, i + 1))}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl bg-emerald-800 px-5 text-sm font-medium text-white hover:bg-emerald-900 cursor-pointer"
                >
                  <span>পরবর্তী</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(true)}
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  {submitting ? 'জমা হচ্ছে...' : 'পরীক্ষা জমা দিন'}
                </button>
              )}
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="mt-5 rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-xs font-semibold text-slate-700">প্রশ্ন নেভিগেশন</p>
              <button
                type="button"
                onClick={() => setConfirmSubmitOpen(true)}
                className="text-xs font-semibold text-rose-700 hover:text-rose-800 cursor-pointer"
              >
                এখনই জমা দিন
              </button>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
              {activeExam.questions.map((item, idx) => {
                const isDone = answers[idx] !== -1;
                const isCurr = idx === currentQIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentQIdx(idx)}
                    className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums transition cursor-pointer ${
                      isCurr
                        ? 'bg-slate-900 text-white'
                        : isDone
                          ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manual Submit Confirmation Modal */}
          {confirmSubmitOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
              <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
                <h3 className="text-lg font-bold text-slate-900">পরীক্ষা জমা দিতে নিশ্চিত?</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed tabular-nums">
                  মোট প্রশ্ন: <strong>{activeExam.questions.length}</strong> · উত্তর দিয়েছেন: <strong>{answeredCount}</strong> · বাকি: <strong>{activeExam.questions.length - answeredCount}</strong>। জমা দেওয়ার পর ফলাফল ও উত্তরপত্র দেখানো হবে।
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmSubmitOpen(false)}
                    className="flex-1 min-h-[44px] rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    ফিরে যান
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => void finishExam(false)}
                    className="flex-1 min-h-[44px] rounded-xl bg-emerald-800 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
                  >
                    {submitting ? 'জমা হচ্ছে...' : 'জমা দিন'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // ---------- COMPLETED SCORE & ANSWER KEY REVIEW ----------
  if (completed) {
    return (
      <section id="exams" className="py-12 sm:py-16 bg-slate-50 border-y border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <p className="text-xs font-semibold text-emerald-800">
                  {completed.autoSubmitted ? 'সময় শেষ — স্বয়ংক্রিয়ভাবে জমা হয়েছে' : 'পরীক্ষা সফলভাবে সম্পন্ন হয়েছে'}
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
                  {completed.exam.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 tabular-nums">
                  শিক্ষার্থী: {completed.studentName} · রোল: {completed.rollNumber} · সময়: {formatDurationCompact(completed.timeTakenSeconds)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCompleted(null)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>তালিকায় ফিরুন</span>
              </button>
            </div>

            {completed.savedToCloud ? (
              <p className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>আপনার ফলাফল নিরাপদে Firebase Firestore-এ সংরক্ষিত হয়েছে।</span>
              </p>
            ) : completed.saveError ? (
              <p className="mt-4 flex items-center gap-2 text-xs font-medium text-amber-800">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{completed.saveError}</span>
              </p>
            ) : null}

            {/* Score Breakdown */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 col-span-2 sm:col-span-1">
                <p className="text-xs text-emerald-800">প্রাপ্ত নম্বর</p>
                <p className="mt-1 text-2xl font-bold text-emerald-950 tabular-nums">
                  {completed.score}
                  <span className="text-xs font-normal text-emerald-700"> / {completed.maxScore}</span>
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs text-slate-600">সঠিক উত্তর</p>
                <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">{completed.correctCount}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs text-slate-600">ভুল উত্তর</p>
                <p className="mt-1 text-2xl font-bold text-rose-700 tabular-nums">{completed.wrongCount}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs text-slate-600">উত্তর দেয়নি</p>
                <p className="mt-1 text-2xl font-bold text-slate-700 tabular-nums">{completed.unansweredCount}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <p className="text-xs text-slate-600">নেগেটিভ কাটা</p>
                <p className="mt-1 text-2xl font-bold text-rose-700 tabular-nums">-{completed.negativeMarks}</p>
              </div>
            </div>

            {/* Answer Key Review */}
            <div className="mt-10">
              <h3 className="text-lg font-bold text-slate-900 mb-4">ব্যাখ্যাসহ উত্তরপত্র পর্যালোচনা</h3>
              <div className="space-y-4">
                {completed.exam.questions.map((q, idx) => {
                  const picked = completed.answers[idx] ?? -1;
                  const isCorrect = picked === q.correctIndex;
                  const isSkipped = picked === -1;

                  return (
                    <article
                      key={q.id}
                      className="rounded-2xl border border-slate-200 p-4 sm:p-5 bg-white"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium mb-2">
                        <span className="text-slate-500 tabular-nums">প্রশ্ন {idx + 1}</span>
                        {isSkipped ? (
                          <span className="text-slate-600">উত্তর দেওয়া হয়নি</span>
                        ) : isCorrect ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> সঠিক উত্তর
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-rose-700">
                            <XCircle className="h-3.5 w-3.5" /> ভুল উত্তর
                          </span>
                        )}
                      </div>

                      <p className="text-base font-semibold text-slate-900 leading-relaxed">{q.question}</p>

                      <div className="mt-3 grid sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => {
                          const optIsCorrect = oIdx === q.correctIndex;
                          const optIsPicked = oIdx === picked;
                          let style = 'border-slate-200 bg-slate-50/50 text-slate-700';
                          if (optIsCorrect) {
                            style = 'border-emerald-300 bg-emerald-50 text-emerald-950 font-medium';
                          } else if (optIsPicked && !optIsCorrect) {
                            style = 'border-rose-300 bg-rose-50 text-rose-900 font-medium';
                          }
                          return (
                            <div key={oIdx} className={`rounded-xl border px-3 py-2 text-sm flex items-center gap-2 ${style}`}>
                              <span className="font-bold">{toBanglaOptionLabel(oIdx)}.</span>
                              <span className="flex-1">{opt}</span>
                              {optIsCorrect && <span className="text-[11px] text-emerald-800 shrink-0">সঠিক</span>}
                              {optIsPicked && !optIsCorrect && <span className="text-[11px] text-rose-700 shrink-0">আপনার উত্তর</span>}
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <p className="mt-3 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
                          <strong className="text-slate-800">ব্যাখ্যা:</strong> {q.explanation}
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------- ENDED EXAM ANSWER KEY REVIEW ----------
  if (reviewOnlyExam) {
    return (
      <section id="exams" className="py-12 sm:py-16 bg-slate-50 border-y border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-100">
              <div>
                <p className="text-xs font-medium text-slate-500">সমাপ্ত পরীক্ষা · উত্তরপত্র পর্যালোচনা</p>
                <h2 className="mt-1 text-2xl font-bold text-slate-900">{reviewOnlyExam.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setReviewOnlyExam(null)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>তালিকায় ফিরুন</span>
              </button>
            </div>

            <div className="mt-6 space-y-4">
              {reviewOnlyExam.questions.map((q, idx) => (
                <article key={q.id} className="rounded-2xl border border-slate-200 p-4 sm:p-5">
                  <p className="text-xs text-slate-500 tabular-nums mb-1.5">প্রশ্ন {idx + 1}</p>
                  <p className="text-base font-semibold text-slate-900">{q.question}</p>
                  <div className="mt-3 grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt, oIdx) => {
                      const isAns = oIdx === q.correctIndex;
                      return (
                        <div
                          key={oIdx}
                          className={`rounded-xl border px-3 py-2 text-sm flex items-center gap-2 ${
                            isAns
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-950 font-medium'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span className="font-bold">{toBanglaOptionLabel(oIdx)}.</span>
                          <span className="flex-1">{opt}</span>
                          {isAns && <span className="text-[11px] text-emerald-800 shrink-0">সঠিক</span>}
                        </div>
                      );
                    })}
                  </div>
                  {q.explanation && (
                    <p className="mt-3 pt-3 border-t border-slate-100 text-xs sm:text-sm text-slate-600 leading-relaxed">
                      <strong className="text-slate-800">ব্যাখ্যা:</strong> {q.explanation}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---------- MAIN EXAM LIST VIEW ----------
  return (
    <section id="exams" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/80 scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-800">লাইভ মূল্যায়ন পোর্টাল</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">
              অনলাইন MCQ পরীক্ষা
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 leading-relaxed">
              প্রকাশিত পরীক্ষাসমূহ নির্ধারিত সময় অনুযায়ী স্বয়ংক্রিয়ভাবে আসন্ন, চলমান বা সমাপ্ত অবস্থায় দেখা যায়। সমাপ্ত পরীক্ষা ৭ দিন পর্যন্ত তালিকায় প্রদর্শিত থাকে।
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <div className="inline-flex rounded-xl bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => setTab('exams')}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  tab === 'exams' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                পরীক্ষার তালিকা
              </button>
              <button
                type="button"
                onClick={() => setTab('my-results')}
                className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                  tab === 'my-results' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                আমার ফলাফল
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                void loadExams();
                if (user) void loadMyResults();
              }}
              aria-label="তালিকা রিফ্রেশ করুন"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-slate-900 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Auth status strip */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-slate-200 px-4 py-3 text-sm">
          {user ? (
            <div className="flex items-center gap-2 text-slate-700 min-w-0">
              <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" />
              <span className="truncate">
                সাইন-ইন করা আছে: <strong className="text-slate-900">{user.displayName || user.email}</strong>
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 w-full">
              <p className="text-slate-600 text-xs sm:text-sm">
                পরীক্ষায় অংশ নিতে ও ফলাফল Firestore-এ সংরক্ষণ করতে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
              </p>
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void handleGoogleLogin()}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="h-4 w-4" />
                <span>{signingIn ? 'লগইন হচ্ছে...' : 'গুগল দিয়ে সাইন-ইন'}</span>
              </button>
            </div>
          )}
        </div>
        {entryError && !selectedExam && (
          <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs text-rose-800 leading-relaxed">
            {entryError}
          </div>
        )}

        {tab === 'exams' ? (
          <div className="mt-8">
            {loadingExams ? (
              <div className="grid gap-4 md:grid-cols-2">
                {[1, 2].map((n) => (
                  <div key={n} className="h-44 rounded-2xl bg-white border border-slate-200 animate-pulse p-5" />
                ))}
              </div>
            ) : examError ? (
              <div className="rounded-2xl bg-white border border-rose-200 p-6 text-center">
                <p className="text-sm text-rose-700">{examError}</p>
                <button
                  type="button"
                  onClick={() => void loadExams()}
                  className="mt-3 min-h-[40px] rounded-xl bg-emerald-800 px-4 text-xs font-medium text-white cursor-pointer"
                >
                  আবার চেষ্টা করুন
                </button>
              </div>
            ) : visibleExams.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 sm:p-10 text-center">
                <h3 className="text-lg font-semibold text-slate-900">বর্তমানে কোনো প্রকাশিত পরীক্ষা নেই</h3>
                <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  অ্যাডমিন প্যানেল থেকে নতুন MCQ পরীক্ষা তৈরি ও প্রকাশ করলে সেটি সাথে সাথে এখানে চলে আসবে।
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {visibleExams.map(({ exam, status }) => {
                  const statusMeta = getExamWindowLabel(status);
                  return (
                    <article
                      key={exam.id}
                      className="flex flex-col rounded-2xl bg-white border border-slate-200 p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-medium text-slate-500">{exam.subject}</span>
                        <span className={`font-semibold ${statusMeta.className}`}>
                          {statusMeta.label}
                        </span>
                      </div>

                      <h3 className="mt-2 text-lg sm:text-xl font-bold text-slate-900 leading-snug">
                        {exam.title}
                      </h3>
                      {exam.description && (
                        <p className="mt-2 text-sm text-slate-600 leading-relaxed line-clamp-2">
                          {exam.description}
                        </p>
                      )}

                      <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600 tabular-nums">
                        <p>
                          প্রশ্ন: <strong className="text-slate-900">{exam.questionCount}টি</strong> · সময়:{' '}
                          <strong className="text-slate-900">{exam.durationMinutes} মিনিট</strong> · নেগেটিভ:{' '}
                          <strong className="text-slate-900">
                            {exam.negativeMarking ? `-${exam.negativeMarkValue}` : 'বন্ধ'}
                          </strong>
                        </p>
                        <p>শুরু: {formatDateTimeBn(exam.startTime)}</p>
                        <p>শেষ: {formatDateTimeBn(exam.endTime)}</p>
                      </div>

                      <div className="mt-5 flex items-center gap-3">
                        {status === 'live' && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedExam(exam);
                              setEntryError('');
                            }}
                            className="w-full min-h-[46px] rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900 transition cursor-pointer"
                          >
                            পরীক্ষা শুরু করুন
                          </button>
                        )}
                        {status === 'upcoming' && (
                          <button
                            type="button"
                            disabled
                            className="w-full min-h-[46px] rounded-xl bg-slate-100 px-5 text-sm font-medium text-slate-500 cursor-not-allowed"
                          >
                            নির্ধারিত সময়ে শুরু হবে
                          </button>
                        )}
                        {status === 'ended' && (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewOnlyExam(exam);
                              document.getElementById('exams')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                          >
                            উত্তরপত্র দেখুন (সমাপ্ত)
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8">
            {!user ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
                <p className="text-sm text-slate-600">আপনার আগের পরীক্ষার ফলাফল দেখতে গুগল দিয়ে সাইন-ইন করুন।</p>
                <button
                  type="button"
                  onClick={() => void handleGoogleLogin()}
                  className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>গুগল দিয়ে সাইন-ইন</span>
                </button>
              </div>
            ) : loadingResults ? (
              <div className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ) : myResults.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
                এখনো কোনো পরীক্ষায় অংশ নেননি।
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">পরীক্ষা</th>
                      <th className="px-4 py-3">রোল</th>
                      <th className="px-4 py-3">স্কোর</th>
                      <th className="px-4 py-3">সঠিক / ভুল</th>
                      <th className="px-4 py-3">নেগেটিভ</th>
                      <th className="px-4 py-3">তারিখ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {myResults.map((res) => (
                      <tr key={res.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-900 min-w-[180px]">{res.examTitle}</td>
                        <td className="px-4 py-3 text-slate-600">{res.rollNumber}</td>
                        <td className="px-4 py-3 font-bold text-emerald-800">
                          {res.score} / {res.maxScore}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <span className="text-emerald-700">{res.correctCount}</span> /{' '}
                          <span className="text-rose-700">{res.wrongCount}</span>
                        </td>
                        <td className="px-4 py-3 text-rose-700">-{res.negativeMarks}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTimeBn(res.submittedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pre-exam Name & Roll Entry Modal */}
      {selectedExam && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <h3 className="text-xl font-bold text-slate-900">{selectedExam.title}</h3>
            <p className="mt-1.5 text-xs text-slate-600 tabular-nums">
              {selectedExam.questionCount}টি প্রশ্ন · {selectedExam.durationMinutes} মিনিট ·{' '}
              {selectedExam.negativeMarking
                ? `ভুল উত্তরে -${selectedExam.negativeMarkValue} কাটা`
                : 'নেগেটিভ মার্কিং নেই'}
            </p>
            <p className="mt-2 text-xs text-amber-800 leading-relaxed">
              সতর্কতা: কোনো প্রশ্নের উত্তর একবার সিলেক্ট করলে সেটি লক হয়ে যাবে এবং আর পরিবর্তন করা যাবে না।
            </p>

            {!user ? (
              <div className="mt-5 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-center">
                <p className="text-sm text-slate-700">পরীক্ষা শুরু করতে গুগল অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।</p>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void handleGoogleLogin()}
                  className="mt-3 w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>{signingIn ? 'লগইন হচ্ছে...' : 'গুগল দিয়ে সাইন-ইন করুন'}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleStartExam} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="student-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    শিক্ষার্থীর নাম
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    required
                    maxLength={100}
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="যেমন: আরিফুল ইসলাম"
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
                <div>
                  <label htmlFor="student-roll" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    রোল নম্বর
                  </label>
                  <input
                    id="student-roll"
                    type="text"
                    required
                    maxLength={40}
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    placeholder="যেমন: AB-2026-104"
                    className="w-full min-h-[46px] rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 tabular-nums focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {entryError && <p className="text-xs font-medium text-rose-700">{entryError}</p>}

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedExam(null)}
                    className="flex-1 min-h-[46px] rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[46px] rounded-xl bg-emerald-800 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
                  >
                    শুরু করুন
                  </button>
                </div>
              </form>
            )}

            {!user && (
              <button
                type="button"
                onClick={() => setSelectedExam(null)}
                className="mt-3 w-full min-h-[42px] rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                বন্ধ করুন
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
