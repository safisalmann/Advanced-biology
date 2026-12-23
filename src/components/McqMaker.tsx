import React, { useState } from 'react';
import { Copy, Plus, Save, Trash2, Upload } from 'lucide-react';
import type { ExamDoc, ExamDraftInput, McqQuestion } from '../types';
import {
  fromLocalDateTimeInput,
  toBanglaOptionLabel,
  toLocalDateTimeInput,
} from '../lib/examUtils';

interface McqMakerProps {
  initialExam?: ExamDoc | null;
  onSave: (draft: ExamDraftInput, editingExamId?: string) => Promise<void>;
  onCancel: () => void;
}

function makeEmptyQuestion(idx: number): McqQuestion {
  return {
    id: `q_${Date.now()}_${idx}`,
    question: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
  };
}

export const McqMaker: React.FC<McqMakerProps> = ({ initialExam, onSave, onCancel }) => {
  const defaultStart = () => new Date().toISOString();
  const defaultEnd = () => new Date(Date.now() + 3 * 24 * 3600 * 1000).toISOString();

  const [title, setTitle] = useState(initialExam?.title ?? '');
  const [subject, setSubject] = useState(initialExam?.subject ?? 'উদ্ভিদবিজ্ঞান (১ম পত্র)');
  const [description, setDescription] = useState(initialExam?.description ?? '');
  const [startLocal, setStartLocal] = useState(
    toLocalDateTimeInput(initialExam?.startTime ?? defaultStart()),
  );
  const [endLocal, setEndLocal] = useState(
    toLocalDateTimeInput(initialExam?.endTime ?? defaultEnd()),
  );
  const [durationMinutes, setDurationMinutes] = useState(initialExam?.durationMinutes ?? 15);
  const [negativeMarking, setNegativeMarking] = useState(initialExam?.negativeMarking ?? true);
  const [negativeMarkValue, setNegativeMarkValue] = useState(initialExam?.negativeMarkValue ?? 0.25);
  const [isPublished, setIsPublished] = useState(initialExam?.isPublished ?? true);

  const [questions, setQuestions] = useState<McqQuestion[]>(() => {
    if (initialExam && initialExam.questions.length >= 5) {
      return initialExam.questions.map((q) => ({ ...q, options: [...q.options] as [string, string, string, string] }));
    }
    return [1, 2, 3, 4, 5].map((n) => makeEmptyQuestion(n));
  });

  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const updateQuestion = (idx: number, patch: Partial<McqQuestion>) => {
    setQuestions((prev) => prev.map((q, i) => (i === idx ? { ...q, ...patch } : q)));
  };

  const updateOption = (qIdx: number, oIdx: number, val: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options] as [string, string, string, string];
        nextOpts[oIdx] = val;
        return { ...q, options: nextOpts };
      }),
    );
  };

  const addQuestion = () => {
    if (questions.length >= 100) {
      setFormError('সর্বোচ্চ ১০০টি প্রশ্ন যুক্ত করা যাবে।');
      return;
    }
    setQuestions((prev) => [...prev, makeEmptyQuestion(prev.length + 1)]);
  };

  const duplicateQuestion = (idx: number) => {
    if (questions.length >= 100) return;
    const src = questions[idx];
    const clone: McqQuestion = {
      ...src,
      id: `q_${Date.now()}_${idx}_copy`,
      options: [...src.options] as [string, string, string, string],
    };
    setQuestions((prev) => [...prev.slice(0, idx + 1), clone, ...prev.slice(idx + 1)]);
  };

  const removeQuestion = (idx: number) => {
    if (questions.length <= 5) {
      setFormError('প্রতিটি পরীক্ষায় কমপক্ষে ৫টি প্রশ্ন থাকতে হবে।');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleBulkImport = () => {
    setFormError('');
    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const parsed: McqQuestion[] = [];
    for (let i = 0; i < lines.length; i += 1) {
      const parts = lines[i].split('|').map((p) => p.trim());
      if (parts.length < 6) continue;
      const ansNum = Math.min(3, Math.max(0, Number(parts[5]) - 1)) as 0 | 1 | 2 | 3;
      parsed.push({
        id: `bulk_${Date.now()}_${i}`,
        question: parts[0],
        options: [parts[1], parts[2], parts[3], parts[4]],
        correctIndex: Number.isNaN(ansNum) ? 0 : ansNum,
        explanation: parts[6] ?? '',
      });
    }
    if (parsed.length === 0) {
      setFormError('বাল্ক ইমপোর্ট ফরম্যাট সঠিক নয়। প্রতিটি লাইন: প্রশ্ন | অপশন১ | অপশন২ | অপশন৩ | অপশন৪ | সঠিক(1-4) | ব্যাখ্যা');
      return;
    }
    setQuestions((prev) => {
      const cleanedPrev = prev.filter((q) => q.question.trim().length > 0);
      return [...cleanedPrev, ...parsed].slice(0, 100);
    });
    setBulkText('');
    setBulkOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (title.trim().length < 2) {
      setFormError('পরীক্ষার শিরোনাম লিখুন।');
      return;
    }
    if (subject.trim().length < 2) {
      setFormError('বিষয়ের নাম লিখুন।');
      return;
    }
    const startIso = fromLocalDateTimeInput(startLocal);
    const endIso = fromLocalDateTimeInput(endLocal);
    if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
      setFormError('শেষ হওয়ার সময় অবশ্যই শুরুর সময়ের পরের হতে হবে।');
      return;
    }
    if (questions.length < 5 || questions.length > 100) {
      setFormError('প্রশ্ন সংখ্যা অবশ্যই ৫ থেকে ১০০টির মধ্যে হতে হবে।');
      return;
    }

    for (let i = 0; i < questions.length; i += 1) {
      const q = questions[i];
      if (!q.question.trim()) {
        setFormError(`${i + 1} নম্বর প্রশ্নের লেখা খালি আছে।`);
        return;
      }
      if (q.options.some((opt) => !opt.trim())) {
        setFormError(`${i + 1} নম্বর প্রশ্নের ৪টি অপশনই পূরণ করুন।`);
        return;
      }
    }

    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          subject: subject.trim(),
          description: description.trim(),
          startTime: startIso,
          endTime: endIso,
          durationMinutes: Number(durationMinutes),
          negativeMarking,
          negativeMarkValue: negativeMarking ? Number(negativeMarkValue) : 0,
          isPublished,
          questions,
        },
        initialExam?.id,
      );
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'পরীক্ষা সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Exam Metadata */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-slate-900">
            {initialExam ? 'পরীক্ষা সম্পাদনা করুন' : 'নতুন MCQ পরীক্ষা তৈরি করুন'}
          </h3>
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            প্রশ্ন সংখ্যা: {questions.length} / ১০০ (সর্বনিম্ন ৫)
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">পরীক্ষার শিরোনাম</label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: কোষ ও এর গঠন — মেডিকেল ডেইলি টেস্ট"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">বিষয় / অধ্যায়</label>
            <input
              type="text"
              required
              maxLength={100}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">সময়সীমা (মিনিট)</label>
            <input
              type="number"
              min={1}
              max={180}
              required
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm tabular-nums focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">শুরুর তারিখ ও সময়</label>
            <input
              type="datetime-local"
              required
              value={startLocal}
              onChange={(e) => setStartLocal(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm tabular-nums focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">শেষের তারিখ ও সময়</label>
            <input
              type="datetime-local"
              required
              value={endLocal}
              onChange={(e) => setEndLocal(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 text-sm tabular-nums focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">সংক্ষিপ্ত নির্দেশনা (ঐচ্ছিক)</label>
            <textarea
              rows={2}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="সিলেবাস বা পরীক্ষার নিয়মাবলি..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        {/* Negative marking & publish toggles */}
        <div className="grid gap-4 sm:grid-cols-3 pt-4 border-t border-slate-100">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 cursor-pointer">
            <span className="text-sm font-medium text-slate-800">নেগেটিভ মার্কিং</span>
            <input
              type="checkbox"
              checked={negativeMarking}
              onChange={(e) => setNegativeMarking(e.target.checked)}
              className="h-5 w-5 accent-emerald-800 cursor-pointer"
            />
          </label>

          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              প্রতি ভুলে কর্তন মান
            </label>
            <input
              type="number"
              step="0.05"
              min={0}
              max={5}
              disabled={!negativeMarking}
              value={negativeMarkValue}
              onChange={(e) => setNegativeMarkValue(Number(e.target.value))}
              className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm tabular-nums disabled:bg-slate-100 disabled:text-slate-400"
            />
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 cursor-pointer">
            <span className="text-sm font-medium text-slate-800">সাথে সাথে প্রকাশ করুন</span>
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-5 w-5 accent-emerald-800 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Bulk Import Helper */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">দ্রুত প্রশ্ন যুক্ত করুন (বাল্ক ইমপোর্ট)</p>
            <p className="text-xs text-slate-500">একসাথে অনেক প্রশ্ন পেস্ট করে ৫–১০০টি প্রশ্ন দ্রুত তৈরি করুন।</p>
          </div>
          <button
            type="button"
            onClick={() => setBulkOpen((v) => !v)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <Upload className="h-4 w-4" />
            <span>{bulkOpen ? 'বন্ধ করুন' : 'বাল্ক ইমপোর্ট খুলুন'}</span>
          </button>
        </div>

        {bulkOpen && (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-slate-600 leading-relaxed">
              প্রতি লাইনে লিখুন: <code>প্রশ্ন | অপশন ১ | অপশন ২ | অপশন ৩ | অপশন ৪ | সঠিক নম্বর (1-4) | ব্যাখ্যা</code>
            </p>
            <textarea
              rows={5}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder="মাইটোকন্ড্রিয়া কী? | পাওয়ার হাউস | রান্নাঘর | সুইসাইডাল ব্যাগ | পরিবহন নালী | 1 | এটি ATP তৈরি করে।"
              className="w-full rounded-xl border border-slate-300 p-3 text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleBulkImport}
              className="inline-flex min-h-[40px] items-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              প্রশ্নগুলো যুক্ত করুন
            </button>
          </div>
        )}
      </div>

      {/* Question Editors */}
      <div className="space-y-4">
        {questions.map((q, qIdx) => (
          <div key={q.id} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <span className="text-sm font-bold text-emerald-900 tabular-nums">প্রশ্ন #{qIdx + 1}</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => duplicateQuestion(qIdx)}
                  title="ডুপ্লিকেট"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => removeQuestion(qIdx)}
                  title="মুছে ফেলুন"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <textarea
              rows={2}
              required
              maxLength={1000}
              value={q.question}
              onChange={(e) => updateQuestion(qIdx, { question: e.target.value })}
              placeholder="বাংলায় প্রশ্নটি লিখুন..."
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100"
            />

            <div className="grid gap-3 sm:grid-cols-2">
              {q.options.map((opt, oIdx) => (
                <div key={oIdx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct_${q.id}`}
                    checked={q.correctIndex === oIdx}
                    onChange={() => updateQuestion(qIdx, { correctIndex: oIdx as 0 | 1 | 2 | 3 })}
                    aria-label={`${toBanglaOptionLabel(oIdx)} সঠিক উত্তর`}
                    className="h-4 w-4 accent-emerald-800 shrink-0 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-slate-600 w-4 shrink-0">
                    {toBanglaOptionLabel(oIdx)}.
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={400}
                    value={opt}
                    onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                    placeholder={`অপশন ${toBanglaOptionLabel(oIdx)}`}
                    className={`w-full min-h-[42px] rounded-xl border px-3 text-sm focus:outline-none ${
                      q.correctIndex === oIdx
                        ? 'border-emerald-600 bg-emerald-50/40'
                        : 'border-slate-300'
                    }`}
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                সঠিক উত্তরের ব্যাখ্যা / রেফারেন্স
              </label>
              <input
                type="text"
                maxLength={1000}
                value={q.explanation}
                onChange={(e) => updateQuestion(qIdx, { explanation: e.target.value })}
                placeholder="সংক্ষিপ্ত ব্যাখ্যা লিখুন (পরীক্ষা শেষে শিক্ষার্থীদের দেখাবে)"
                className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm"
              />
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        disabled={questions.length >= 100}
        onClick={addQuestion}
        className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 disabled:opacity-50 cursor-pointer"
      >
        <Plus className="h-4 w-4" />
        <span>নতুন প্রশ্ন যুক্ত করুন ({questions.length}/১০০)</span>
      </button>

      {formError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800">
          {formError}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="w-full sm:w-auto min-h-[46px] rounded-xl border border-slate-300 bg-white px-6 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          বাতিল করুন
        </button>
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'সংরক্ষণ হচ্ছে...' : initialExam ? 'আপডেট সংরক্ষণ করুন' : 'পরীক্ষা সংরক্ষণ করুন'}</span>
        </button>
      </div>
    </form>
  );
};
