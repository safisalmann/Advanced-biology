import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface Props {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<Props> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 text-white font-medium hover:bg-emerald-900 active:scale-[0.98] transition cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[42px] px-4 text-sm'
        }`}
        aria-label="অ্যাপ ইনস্টল করুন"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span>ইনস্টল</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 font-medium hover:bg-slate-50 transition cursor-pointer whitespace-nowrap shrink-0 ${
            compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[42px] px-4 text-sm'
          }`}
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>অ্যাপ ইনস্টল</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-semibold text-slate-900">
                  iPhone / iPad-এ অ্যাপ ইনস্টল করুন
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="বন্ধ করুন"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-emerald-800 tabular-nums">১.</span>
                  <span>
                    Safari ব্রাউজারের নিচের <Share className="inline h-4 w-4 mx-0.5 text-slate-800" /> <strong>Share</strong> বাটনে ট্যাপ করুন।
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-emerald-800 tabular-nums">২.</span>
                  <span>
                    নিচে স্ক্রল করে <strong>Add to Home Screen</strong> নির্বাচন করুন।
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-semibold text-emerald-800 tabular-nums">৩.</span>
                  <span>
                    উপরের ডানে <strong>Add</strong> চাপলেই অ্যাপটি হোম স্ক্রিনে যুক্ত হবে।
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full min-h-[44px] rounded-xl bg-emerald-800 text-sm font-medium text-white hover:bg-emerald-900 transition-colors cursor-pointer"
              >
                বুঝেছি
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
