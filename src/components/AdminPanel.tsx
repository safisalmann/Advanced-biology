import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ExamDoc, ExamDraftInput, ExamResultDoc } from '../types';
import {
  createExamInFirestore,
  deleteExamFromFirestore,
  deleteResultFromFirestore,
  fetchAdminSettings,
  fetchAllExamsForAdmin,
  fetchAllResultsForAdmin,
  saveAdminSettings,
  seedSampleBiologyExams,
  toggleExamPublished,
  updateExamInFirestore,
} from '../lib/firestoreService';
import {
  exportResultsToCSV,
  exportResultsToExcel,
  formatDateTimeBn,
  getExamWindowLabel,
  getExamWindowStatus,
  sha256Hex,
} from '../lib/examUtils';
import { formatAuthErrorBn, signInWithGoogle, signInWithGoogleRedirect, signOutUser } from '../lib/firebase';
import { McqMaker } from './McqMaker';
import { AdminSetupGuide } from './AdminSetupGuide';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  checkingAdmin: boolean;
  onBackHome: () => void;
}

type AdminTab = 'exams' | 'maker' | 'results' | 'setup';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  user,
  authReady,
  isAdmin,
  checkingAdmin,
  onBackHome,
}) => {
  const [tab, setTab] = useState<AdminTab>('exams');
  const [exams, setExams] = useState<ExamDoc[]>([]);
  const [results, setResults] = useState<ExamResultDoc[]>([]);
  const [selectedExamFilter, setSelectedExamFilter] = useState<string>('all');
  const [editingExam, setEditingExam] = useState<ExamDoc | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Optional secondary PIN lock
  const [pinEnabled, setPinEnabled] = useState(false);
  const [pinHash, setPinHash] = useState('');
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const loadAdminWorkspace = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setErrorMessage('');
    try {
      const [examList, resultList, settings] = await Promise.all([
        fetchAllExamsForAdmin(),
        fetchAllResultsForAdmin(selectedExamFilter),
        fetchAdminSettings().catch(() => null),
      ]);
      setExams(examList);
      setResults(resultList);
      if (settings) {
        setPinEnabled(Boolean(settings.pinEnabled));
        setPinHash(settings.pinHash || '');
        if (!settings.pinEnabled) {
          setPinUnlocked(true);
        }
      } else {
        setPinEnabled(false);
        setPinUnlocked(true);
      }
    } catch {
      setErrorMessage('Firestore থেকে অ্যাডমিন ডেটা লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, selectedExamFilter]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminWorkspace();
    }
  }, [authReady, isAdmin, loadAdminWorkspace]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setErrorMessage('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setErrorMessage(formatAuthErrorBn(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleRedirectSignIn = async () => {
    setSigningIn(true);
    setErrorMessage('');
    try {
      await signInWithGoogleRedirect();
    } catch (err) {
      setErrorMessage(formatAuthErrorBn(err));
      setSigningIn(false);
    }
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    const digest = await sha256Hex(pinInput);
    if (digest === pinHash) {
      setPinUnlocked(true);
      setPinInput('');
    } else {
      setPinError('ভুল পিন নম্বর দিয়েছেন। আবার চেষ্টা করুন।');
    }
  };

  const handleSaveExam = async (draft: ExamDraftInput, editingExamId?: string) => {
    setStatusMessage('');
    if (editingExamId) {
      await updateExamInFirestore(editingExamId, draft);
      setStatusMessage('পরীক্ষাটি সফলভাবে আপডেট করা হয়েছে।');
    } else {
      await createExamInFirestore(draft);
      setStatusMessage('নতুন পরীক্ষা সফলভাবে তৈরি ও সংরক্ষণ করা হয়েছে।');
    }
    setEditingExam(null);
    setTab('exams');
    await loadAdminWorkspace();
  };

  const handleTogglePublish = async (exam: ExamDoc) => {
    setStatusMessage('');
    await toggleExamPublished(exam);
    setStatusMessage(
      exam.isPublished ? 'পরীক্ষাটি আনপাবলিশ করা হয়েছে।' : 'পরীক্ষাটি শিক্ষার্থীদের জন্য প্রকাশ করা হয়েছে।',
    );
    await loadAdminWorkspace();
  };

  const handleDeleteExam = async (exam: ExamDoc) => {
    if (!window.confirm(`"${exam.title}" পরীক্ষাটি মুছে ফেলতে নিশ্চিত?`)) return;
    await deleteExamFromFirestore(exam.id);
    setStatusMessage('পরীক্ষাটি মুছে ফেলা হয়েছে।');
    await loadAdminWorkspace();
  };

  const handleDeleteResult = async (res: ExamResultDoc) => {
    if (!window.confirm(`${res.studentName}-এর ফলাফলটি মুছে ফেলবেন?`)) return;
    await deleteResultFromFirestore(res.id);
    setStatusMessage('ফলাফল রেকর্ড মুছে ফেলা হয়েছে।');
    await loadAdminWorkspace();
  };

  const handleSeedSamples = async () => {
    setSeeding(true);
    setStatusMessage('');
    setErrorMessage('');
    try {
      const count = await seedSampleBiologyExams();
      setStatusMessage(`${count}টি নমুনা বাংলা বায়োলজি MCQ পরীক্ষা Firestore-এ যুক্ত করা হয়েছে।`);
      await loadAdminWorkspace();
    } catch {
      setErrorMessage('নমুনা পরীক্ষা যুক্ত করতে সমস্যা হয়েছে।');
    } finally {
      setSeeding(false);
    }
  };

  const handleSavePinSettings = async (enabled: boolean, hash: string) => {
    await saveAdminSettings(enabled, hash);
    setPinEnabled(enabled);
    setPinHash(hash);
    if (!enabled) setPinUnlocked(true);
  };

  const summary = useMemo(() => {
    if (results.length === 0) {
      return { total: 0, avg: 0, highest: 0 };
    }
    const total = results.length;
    const sum = results.reduce((acc, r) => acc + r.score, 0);
    const highest = Math.max(...results.map((r) => r.score));
    return {
      total,
      avg: Number((sum / total).toFixed(2)),
      highest: Number(highest.toFixed(2)),
    };
  }, [results]);

  // ---------- GATE 1: NOT SIGNED IN ----------
  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4">
        <div className="text-sm text-slate-600">অ্যাডমিন অনুমোদন যাচাই হচ্ছে...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-12 pb-24 lg:pb-12">
        <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-7 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">অ্যাডমিন প্যানেল লগইন</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্ট (<strong>safisalmann@gmail.com</strong>) দিয়ে সাইন-ইন করুন।
          </p>
          {errorMessage && (
            <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800 leading-relaxed text-left">
              {errorMessage}
            </div>
          )}
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleSignIn()}
            className="mt-6 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            <span>{signingIn ? 'লগইন হচ্ছে...' : 'গুগল দিয়ে অ্যাডমিন সাইন-ইন'}</span>
          </button>
          <button
            type="button"
            disabled={signingIn}
            onClick={() => void handleRedirectSignIn()}
            className="mt-2.5 w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            পপআপ বন্ধ হয়ে গেলে Redirect দিয়ে লগইন করুন
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-2 w-full min-h-[42px] rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            হোম পেজে ফিরে যান
          </button>
        </div>
      </div>
    );
  }

  // ---------- GATE 2: SIGNED IN BUT NOT ADMIN ----------
  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-12 pb-24 lg:pb-12">
        <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-7 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">অনুমোদিত অ্যাডমিন নয়</h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            আপনি <strong>{user.email}</strong> দিয়ে সাইন-ইন করেছেন, কিন্তু এই অ্যাকাউন্টে অ্যাডমিন অনুমতি নেই। অনুগ্রহ করে অ্যাডমিন অ্যাকাউন্ট ব্যবহার করুন।
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              অন্য অ্যাকাউন্ট দিয়ে সাইন-ইন করুন
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              হোম পেজে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ---------- GATE 3: SECONDARY PIN LOCK ----------
  if (pinEnabled && pinHash && !pinUnlocked) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center px-4 py-12 pb-24 lg:pb-12">
        <form
          onSubmit={handleVerifyPin}
          className="w-full max-w-sm rounded-3xl bg-white border border-slate-200 p-7 text-center shadow-sm"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-slate-900">অ্যাডমিন পিন দিন</h1>
          <p className="mt-1.5 text-xs text-slate-600">{user.email} যাচাই করা হয়েছে।</p>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            autoFocus
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
            className="mt-5 w-full min-h-[50px] rounded-xl border border-slate-300 text-center text-2xl tracking-[0.4em] tabular-nums focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
          {pinError && <p className="mt-2 text-xs text-rose-700">{pinError}</p>}
          <button
            type="submit"
            className="mt-5 w-full min-h-[46px] rounded-xl bg-emerald-800 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
          >
            আনলক করুন
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="mt-2 w-full min-h-[40px] text-xs font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            সাইন-আউট
          </button>
        </form>
      </div>
    );
  }

  // ---------- AUTHENTICATED ADMIN DASHBOARD ----------
  return (
    <div className="min-h-screen bg-slate-50 pb-24 lg:pb-16">
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer mb-2"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>মূল ওয়েবসাইটে ফিরে যান</span>
              </button>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Advanced Biology — অ্যাডমিন প্যানেল
              </h1>
              <p className="mt-1 text-xs text-slate-500 truncate">{user.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadAdminWorkspace()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>রিফ্রেশ</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>লগআউট</span>
              </button>
            </div>
          </div>

          {/* Admin Tabs */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'exams', label: `পরীক্ষাসমূহ (${exams.length})` },
                { id: 'maker', label: editingExam ? 'পরীক্ষা সম্পাদনা' : 'MCQ মেকার' },
                { id: 'results', label: `ফলাফল শিট (${results.length})` },
                { id: 'setup', label: 'সেটআপ ও পিন' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === 'maker' && tab !== 'maker') {
                    setEditingExam(null);
                  }
                  setTab(item.id);
                }}
                className={`min-h-[40px] rounded-xl px-4 text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                  tab === item.id
                    ? 'bg-emerald-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {statusMessage && (
          <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-900">
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-800">
            {errorMessage}
          </div>
        )}

        {/* TAB 1: EXAMS LIST */}
        {tab === 'exams' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">সকল পরীক্ষা ব্যবস্থাপনা</h2>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedSamples()}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 text-xs font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{seeding ? 'যুক্ত হচ্ছে...' : 'নমুনা পরীক্ষা যুক্ত করুন'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingExam(null);
                    setTab('maker');
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-800 px-4 text-xs font-semibold text-white hover:bg-emerald-900 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  <span>নতুন পরীক্ষা</span>
                </button>
              </div>
            </div>

            {loadingData ? (
              <div className="h-40 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ) : exams.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
                <h3 className="text-lg font-semibold text-slate-900">এখনো কোনো পরীক্ষা তৈরি করা হয়নি</h3>
                <p className="mt-2 text-sm text-slate-600">
                  “নতুন পরীক্ষা” বাটনে ক্লিক করে ৫–১০০টি প্রশ্নের MCQ পরীক্ষা তৈরি করুন অথবা “নমুনা পরীক্ষা যুক্ত করুন” বাটন দিয়ে দ্রুত শুরু করুন।
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {exams.map((exam) => {
                  const winStatus = getExamWindowStatus(exam);
                  const meta = getExamWindowLabel(winStatus);
                  return (
                    <article
                      key={exam.id}
                      className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500 font-medium">{exam.subject}</span>
                          <span className="tabular-nums font-semibold">
                            <span className={exam.isPublished ? 'text-emerald-700' : 'text-amber-700'}>
                              {exam.isPublished ? 'প্রকাশিত' : 'ড্রাফট'}
                            </span>
                            <span className="mx-1.5 text-slate-300">·</span>
                            <span className={meta.className}>{meta.label}</span>
                          </span>
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-slate-900 leading-snug">{exam.title}</h3>
                        <p className="mt-2 text-xs text-slate-600 tabular-nums leading-relaxed">
                          {exam.questionCount}টি প্রশ্ন · {exam.durationMinutes} মিনিট · নেগেটিভ:{' '}
                          {exam.negativeMarking ? `-${exam.negativeMarkValue}` : 'বন্ধ'}
                          <br />
                          শুরু: {formatDateTimeBn(exam.startTime)}
                          <br />
                          শেষ: {formatDateTimeBn(exam.endTime)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => void handleTogglePublish(exam)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          {exam.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          <span>{exam.isPublished ? 'আনপাবলিশ' : 'প্রকাশ করুন'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingExam(exam);
                            setTab('maker');
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>সম্পাদনা</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedExamFilter(exam.id);
                            setTab('results');
                          }}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 px-3 text-xs font-medium text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          <span>ফলাফল</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteExam(exam)}
                          className="ml-auto inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>মুছুন</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MCQ MAKER */}
        {tab === 'maker' && (
          <McqMaker
            initialExam={editingExam}
            onSave={handleSaveExam}
            onCancel={() => {
              setEditingExam(null);
              setTab('exams');
            }}
          />
        )}

        {/* TAB 3: RESULTS SHEET */}
        {tab === 'results' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="exam-filter" className="text-sm font-semibold text-slate-800">
                  পরীক্ষা ফিল্টার:
                </label>
                <select
                  id="exam-filter"
                  value={selectedExamFilter}
                  onChange={(e) => setSelectedExamFilter(e.target.value)}
                  className="min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
                >
                  <option value="all">সকল পরীক্ষা</option>
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={results.length === 0}
                  onClick={() => exportResultsToCSV(results, `results-${selectedExamFilter}`)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>CSV ডাউনলোড</span>
                </button>
                <button
                  type="button"
                  disabled={results.length === 0}
                  onClick={() => exportResultsToExcel(results, `results-${selectedExamFilter}`)}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-800 px-4 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-40 cursor-pointer"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Excel (.xls) ডাউনলোড</span>
                </button>
              </div>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <p className="text-xs text-slate-500">মোট অংশগ্রহণ</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{summary.total}</p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <p className="text-xs text-slate-500">গড় স্কোর</p>
                <p className="mt-1 text-2xl font-bold text-emerald-800 tabular-nums">{summary.avg}</p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-4">
                <p className="text-xs text-slate-500">সর্বোচ্চ স্কোর</p>
                <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">{summary.highest}</p>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-600">
                এখনো কোনো শিক্ষার্থীর ফলাফল জমা হয়নি।
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">#</th>
                      <th className="px-4 py-3">শিক্ষার্থীর নাম</th>
                      <th className="px-4 py-3">রোল</th>
                      <th className="px-4 py-3">পরীক্ষা</th>
                      <th className="px-4 py-3">স্কোর</th>
                      <th className="px-4 py-3">সঠিক / ভুল / বাকি</th>
                      <th className="px-4 py-3">নেগেটিভ</th>
                      <th className="px-4 py-3">জমা দেওয়ার সময়</th>
                      <th className="px-4 py-3">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 tabular-nums">
                    {results.map((r, idx) => (
                      <tr key={r.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 font-medium text-slate-500">{idx + 1}</td>
                        <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">{r.studentName}</td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{r.rollNumber}</td>
                        <td className="px-4 py-3 text-slate-600 min-w-[160px]">{r.examTitle}</td>
                        <td className="px-4 py-3 font-bold text-emerald-800 whitespace-nowrap">
                          {r.score} / {r.maxScore}
                        </td>
                        <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                          <span className="text-emerald-700">{r.correctCount}</span> /{' '}
                          <span className="text-rose-700">{r.wrongCount}</span> /{' '}
                          <span className="text-slate-500">{r.unansweredCount}</span>
                        </td>
                        <td className="px-4 py-3 text-rose-700 whitespace-nowrap">-{r.negativeMarks}</td>
                        <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                          {formatDateTimeBn(r.submittedAt)}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => void handleDeleteResult(r)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                            aria-label="ফলাফল মুছুন"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SETUP GUIDE & PIN */}
        {tab === 'setup' && (
          <AdminSetupGuide pinEnabled={pinEnabled} onSavePinSettings={handleSavePinSettings} />
        )}
      </div>
    </div>
  );
};
