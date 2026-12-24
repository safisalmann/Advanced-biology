import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Link2,
  LogOut,
  PlayCircle,
  RefreshCw,
  StickyNote,
  Trophy,
  Youtube,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { ClassResultDoc, ExamDoc, ExamResultDoc, MaterialDoc, MaterialType } from '../types';
import {
  fetchClassResults,
  fetchMaterials,
  fetchMyResults,
  fetchPublishedExams,
} from '../lib/firestoreService';
import {
  formatDateTimeBn,
  getExamWindowLabel,
  getExamWindowStatus,
} from '../lib/examUtils';
import { signOutUser } from '../lib/firebase';
import { COACHING_CONTACT } from '../data/coachingData';

interface StudentDashboardProps {
  user: User;
  isAdmin: boolean;
  onBackHome: () => void;
  onOpenExamPage: () => void;
  onOpenAdminLogin: () => void;
}

type DashboardTab = 'exams' | 'results' | 'materials';

function getMaterialMeta(type: MaterialType) {
  switch (type) {
    case 'pdf':
      return { label: 'PDF নোট', icon: FileText, color: 'text-rose-700 bg-rose-50' };
    case 'video':
      return { label: 'ভিডিও ক্লাস', icon: PlayCircle, color: 'text-blue-700 bg-blue-50' };
    case 'note':
      return { label: 'লেকচার শিট', icon: StickyNote, color: 'text-amber-700 bg-amber-50' };
    default:
      return { label: 'রিসোর্স লিংক', icon: Link2, color: 'text-emerald-700 bg-emerald-50' };
  }
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  isAdmin,
  onBackHome,
  onOpenExamPage,
  onOpenAdminLogin,
}) => {
  const [tab, setTab] = useState<DashboardTab>('exams');
  const [exams, setExams] = useState<ExamDoc[]>([]);
  const [myResults, setMyResults] = useState<ExamResultDoc[]>([]);
  const [classResults, setClassResults] = useState<ClassResultDoc[]>([]);
  const [materials, setMaterials] = useState<MaterialDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [examList, myResList, clsResList, matList] = await Promise.all([
        fetchPublishedExams().catch(() => [] as ExamDoc[]),
        fetchMyResults().catch(() => [] as ExamResultDoc[]),
        fetchClassResults().catch(() => [] as ClassResultDoc[]),
        fetchMaterials().catch(() => [] as MaterialDoc[]),
      ]);
      setExams(examList);
      setMyResults(myResList);
      setClassResults(clsResList);
      setMaterials(matList);
    } catch {
      setError('ড্যাশবোর্ডের তথ্য লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const visibleExams = useMemo(() => {
    return exams
      .map((exam) => ({ exam, status: getExamWindowStatus(exam) }))
      .filter((item) => item.status !== 'expired');
  }, [exams]);

  const liveCount = visibleExams.filter((x) => x.status === 'live').length;

  return (
    <main className="min-h-screen bg-slate-50 pb-24 lg:pb-16">
      <div className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>হোম পেজে ফিরে যান</span>
          </button>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-800">শিক্ষার্থী ড্যাশবোর্ড</p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900 truncate">
                স্বাগতম, {user.displayName || 'শিক্ষার্থী'}
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-500 truncate">{user.email}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadAll()}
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

          {/* Summary counters */}
          <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4">
              <p className="text-[11px] sm:text-xs text-slate-500">চলমান পরীক্ষা</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold text-emerald-800 tabular-nums">{liveCount}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4">
              <p className="text-[11px] sm:text-xs text-slate-500">আমার ফলাফল</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">
                {myResults.length + classResults.length}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 sm:p-4">
              <p className="text-[11px] sm:text-xs text-slate-500">ম্যাটেরিয়াল</p>
              <p className="mt-1 text-xl sm:text-2xl font-bold text-slate-900 tabular-nums">{materials.length}</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'exams', label: 'পরীক্ষা (Exam)', icon: ClipboardCheck },
                { id: 'results', label: 'ক্লাস রেজাল্ট', icon: Trophy },
                { id: 'materials', label: 'স্টাডি ম্যাটেরিয়াল', icon: BookOpen },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 text-sm font-semibold transition cursor-pointer whitespace-nowrap shrink-0 ${
                    tab === item.id
                      ? 'bg-emerald-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-5 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div key={n} className="h-36 rounded-2xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : tab === 'exams' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">অনলাইন MCQ পরীক্ষাসমূহ</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  পরীক্ষা শুরু করতে আলাদা পরীক্ষা পেজে গিয়ে নাম, মোবাইল নম্বর ও রোল (ঐচ্ছিক) দিন।
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenExamPage}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
              >
                <span>পরীক্ষা পেজে যান</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {visibleExams.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
                বর্তমানে কোনো প্রকাশিত পরীক্ষা নেই।
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {visibleExams.map(({ exam, status }) => {
                  const statusMeta = getExamWindowLabel(status);
                  return (
                    <article
                      key={exam.id}
                      className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500 font-medium">{exam.subject}</span>
                          <span className={`font-semibold ${statusMeta.className}`}>{statusMeta.label}</span>
                        </div>
                        <h3 className="mt-2 text-lg font-bold text-slate-900 leading-snug">{exam.title}</h3>
                        <p className="mt-2 text-xs text-slate-600 tabular-nums leading-relaxed">
                          প্রশ্ন: {exam.questionCount}টি · সময়: {exam.durationMinutes} মিনিট · নেগেটিভ:{' '}
                          {exam.negativeMarking ? `-${exam.negativeMarkValue}` : 'বন্ধ'}
                          <br />
                          শুরু: {formatDateTimeBn(exam.startTime)} · শেষ: {formatDateTimeBn(exam.endTime)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={onOpenExamPage}
                        className="w-full min-h-[44px] rounded-xl bg-emerald-800 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
                      >
                        {status === 'live'
                          ? 'পরীক্ষা দিতে যান'
                          : status === 'ended'
                            ? 'উত্তরপত্র দেখুন'
                            : 'পরীক্ষা পেজে বিস্তারিত দেখুন'}
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        ) : tab === 'results' ? (
          <div className="space-y-8">
            {/* My online exam results */}
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3">আমার অনলাইন পরীক্ষার ফলাফল</h2>
              {myResults.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
                  আপনি এখনো কোনো অনলাইন MCQ পরীক্ষায় অংশ নেননি।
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
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{res.rollNumber || '—'}</td>
                          <td className="px-4 py-3 font-bold text-emerald-800 whitespace-nowrap">
                            {res.score} / {res.maxScore}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-emerald-700">{res.correctCount}</span> /{' '}
                            <span className="text-rose-700">{res.wrongCount}</span>
                          </td>
                          <td className="px-4 py-3 text-rose-700 whitespace-nowrap">-{res.negativeMarks}</td>
                          <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                            {formatDateTimeBn(res.submittedAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Offline Class Results Board */}
            <section>
              <h2 className="text-lg font-bold text-slate-900 mb-3">ক্লাস টেস্ট রেজাল্ট বোর্ড</h2>
              {classResults.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center text-sm text-slate-600">
                  অ্যাডমিন এখনো কোনো ক্লাস টেস্ট ফলাফল প্রকাশ করেননি।
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">পরীক্ষা ও বিষয়</th>
                        <th className="px-4 py-3">শিক্ষার্থী</th>
                        <th className="px-4 py-3">রোল</th>
                        <th className="px-4 py-3">স্কোর</th>
                        <th className="px-4 py-3">র‍্যাংক</th>
                        <th className="px-4 py-3">তারিখ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 tabular-nums">
                      {classResults.map((cr) => (
                        <tr key={cr.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3 min-w-[160px]">
                            <p className="font-semibold text-slate-900">{cr.title}</p>
                            <p className="text-xs text-slate-500">{cr.subject}</p>
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-800 whitespace-nowrap">{cr.studentName}</td>
                          <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{cr.rollNumber || '—'}</td>
                          <td className="px-4 py-3 font-bold text-emerald-800 whitespace-nowrap">
                            {cr.score} / {cr.totalMarks}
                          </td>
                          <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{cr.rank || '—'}</td>
                          <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">{cr.examDate || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900">স্টাডি ম্যাটেরিয়াল ও লেকচার শিট</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  কোচিং থেকে শেয়ার করা PDF নোট, লেকচার শিট ও ভিডিও ক্লাসসমূহ এখানে পাওয়া যাবে।
                </p>
              </div>
              <a
                href={COACHING_CONTACT.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 text-xs font-semibold text-white hover:bg-rose-800"
              >
                <Youtube className="h-4 w-4" />
                <span>YouTube চ্যানেল</span>
              </a>
            </div>

            {materials.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
                <h3 className="text-base font-semibold text-slate-900">এখনো কোনো স্টাডি ম্যাটেরিয়াল আপলোড করা হয়নি</h3>
                <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
                  অ্যাডমিন প্যানেল থেকে নতুন PDF, নোট বা ভিডিও যুক্ত করলে এখানে সাথে সাথে দেখা যাবে। ততক্ষণ আমাদের YouTube চ্যানেলের ক্লাস দেখতে পারেন।
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {materials.map((mat) => {
                  const meta = getMaterialMeta(mat.type);
                  const Icon = meta.icon;
                  return (
                    <article
                      key={mat.id}
                      className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.color}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-xs text-slate-500 truncate">
                              {meta.label} · {mat.subject}
                            </p>
                            <h3 className="text-base font-bold text-slate-900 truncate">{mat.title}</h3>
                          </div>
                        </div>
                        {mat.description && (
                          <p className="mt-3 text-sm text-slate-600 leading-relaxed">{mat.description}</p>
                        )}
                      </div>
                      <a
                        href={mat.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800 hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-900 transition"
                      >
                        <span>ওপেন করুন</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Bottom blue Admin Login / Panel link */}
        <div className="mt-12 pt-6 border-t border-slate-200 text-center">
          <button
            type="button"
            onClick={onOpenAdminLogin}
            className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            {isAdmin ? 'অ্যাডমিন প্যানেলে যান (Admin Panel)' : 'অ্যাডমিন লগইন (Admin Login)'}
          </button>
        </div>
      </div>
    </main>
  );
};
