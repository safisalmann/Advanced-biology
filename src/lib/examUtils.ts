import type { Timestamp } from 'firebase/firestore';
import type { ExamDoc, ExamResultDoc, ExamWindowStatus } from '../types';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function getExamWindowStatus(exam: Pick<ExamDoc, 'startTime' | 'endTime'>, nowMs: number = Date.now()): ExamWindowStatus {
  const startMs = new Date(exam.startTime).getTime();
  const endMs = new Date(exam.endTime).getTime();

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    return 'upcoming';
  }
  if (nowMs < startMs) {
    return 'upcoming';
  }
  if (nowMs <= endMs) {
    return 'live';
  }
  if (nowMs <= endMs + SEVEN_DAYS_MS) {
    return 'ended';
  }
  return 'expired';
}

export function getExamWindowLabel(status: ExamWindowStatus): { label: string; className: string } {
  switch (status) {
    case 'live':
      return { label: 'চলমান পরীক্ষা', className: 'text-emerald-700' };
    case 'upcoming':
      return { label: 'আসন্ন পরীক্ষা', className: 'text-amber-700' };
    case 'ended':
      return { label: 'সমাপ্ত', className: 'text-slate-600' };
    case 'expired':
      return { label: 'মেয়াদোত্তীর্ণ', className: 'text-slate-400' };
  }
}

export function formatDateTimeBn(value: string | Timestamp | Date | null | undefined): string {
  if (!value) return '—';
  let date: Date;
  if (typeof value === 'string') {
    date = new Date(value);
  } else if (value instanceof Date) {
    date = value;
  } else if (typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    date = value.toDate();
  } else {
    return '—';
  }

  if (Number.isNaN(date.getTime())) return '—';

  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function toLocalDateTimeInput(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromLocalDateTimeInput(localVal: string): string {
  const date = new Date(localVal);
  if (Number.isNaN(date.getTime())) return new Date().toISOString();
  return date.toISOString();
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function formatDurationCompact(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins} মি. ${secs} সে.`;
}

export function toBanglaOptionLabel(index: number): string {
  const labels = ['ক', 'খ', 'গ', 'ঘ'];
  return labels[index] ?? String(index + 1);
}

export function computeExamScore(
  questions: ExamDoc['questions'],
  answers: number[],
  negativeMarking: boolean,
  negativeMarkValue: number,
) {
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  questions.forEach((q, idx) => {
    const picked = answers[idx] ?? -1;
    if (picked === -1) {
      unansweredCount += 1;
    } else if (picked === q.correctIndex) {
      correctCount += 1;
    } else {
      wrongCount += 1;
    }
  });

  const deduction = negativeMarking ? Number((wrongCount * negativeMarkValue).toFixed(2)) : 0;
  const finalScore = Number((correctCount - deduction).toFixed(2));

  return {
    correctCount,
    wrongCount,
    unansweredCount,
    negativeMarks: deduction,
    score: finalScore,
    maxScore: questions.length,
  };
}

export function sanitizeIdSegment(prefix: string): string {
  const raw = `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
}

export async function sha256Hex(value: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportResultsToCSV(results: ExamResultDoc[], fileLabel = 'advanced-biology-results'): void {
  const headers = [
    'নাম (Name)',
    'মোবাইল নম্বর (Mobile)',
    'রোল নম্বর (Roll)',
    'পরীক্ষা (Exam)',
    'প্রাপ্ত নম্বর (Score)',
    'পূর্ণমান (Max Score)',
    'সঠিক (Correct)',
    'ভুল (Wrong)',
    'উত্তর দেয়নি (Skipped)',
    'নেগেটিভ মার্ক (Negative)',
    'সময় (Seconds)',
    'অটো সাবমিট (Auto)',
    'জমা দেওয়ার সময় (Submitted At)',
  ];

  const rows = results.map((r) => [
    r.studentName,
    r.mobileNumber || '—',
    r.rollNumber || '—',
    r.examTitle,
    r.score,
    r.maxScore,
    r.correctCount,
    r.wrongCount,
    r.unansweredCount,
    r.negativeMarks,
    r.timeTakenSeconds,
    r.autoSubmitted ? 'হ্যাঁ' : 'না',
    formatDateTimeBn(r.submittedAt),
  ]);

  const csvContent =
    '\uFEFF' +
    [headers, ...rows]
      .map((row) => row.map(escapeCsvCell).join(','))
      .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, `${fileLabel}.csv`);
}

function escapeXml(value: string | number | boolean): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function exportResultsToExcel(results: ExamResultDoc[], fileLabel = 'advanced-biology-results'): void {
  const headers = [
    'নাম (Name)',
    'মোবাইল নম্বর (Mobile)',
    'রোল নম্বর (Roll)',
    'পরীক্ষা (Exam)',
    'প্রাপ্ত নম্বর (Score)',
    'পূর্ণমান (Max Score)',
    'সঠিক (Correct)',
    'ভুল (Wrong)',
    'উত্তর দেয়নি (Skipped)',
    'নেগেটিভ মার্ক (Negative)',
    'সময় (Seconds)',
    'অটো সাবমিট (Auto)',
    'জমা দেওয়ার সময় (Submitted At)',
  ];

  const rowsHtml = results
    .map(
      (r) => `<tr>
        <td>${escapeXml(r.studentName)}</td>
        <td>${escapeXml(r.mobileNumber || '—')}</td>
        <td>${escapeXml(r.rollNumber || '—')}</td>
        <td>${escapeXml(r.examTitle)}</td>
        <td>${escapeXml(r.score)}</td>
        <td>${escapeXml(r.maxScore)}</td>
        <td>${escapeXml(r.correctCount)}</td>
        <td>${escapeXml(r.wrongCount)}</td>
        <td>${escapeXml(r.unansweredCount)}</td>
        <td>${escapeXml(r.negativeMarks)}</td>
        <td>${escapeXml(r.timeTakenSeconds)}</td>
        <td>${escapeXml(r.autoSubmitted ? 'হ্যাঁ' : 'না')}</td>
        <td>${escapeXml(formatDateTimeBn(r.submittedAt))}</td>
      </tr>`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="UTF-8" /></head>
<body>
  <table border="1">
    <thead><tr>${headers.map((h) => `<th>${escapeXml(h)}</th>`).join('')}</tr></thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF', html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  triggerDownload(blob, `${fileLabel}.xls`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
