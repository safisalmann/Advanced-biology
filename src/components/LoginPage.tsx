import React, { useState } from 'react';
import { GraduationCap, LogIn } from 'lucide-react';
import type { User } from 'firebase/auth';
import { BRAND_ASSETS } from '../data/coachingData';
import { formatAuthErrorBn, signInWithGoogle, signInWithGoogleRedirect } from '../lib/firebase';
import { StudentDashboard } from './StudentDashboard';

interface LoginPageProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  onBackHome: () => void;
  onOpenExamPage: () => void;
  onOpenAdminLogin: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  user,
  authReady,
  isAdmin,
  onBackHome,
  onOpenExamPage,
  onOpenAdminLogin,
}) => {
  const [signingIn, setSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50 px-4">
        <p className="text-sm text-slate-600">লোড হচ্ছে...</p>
      </div>
    );
  }

  // Signed-in student (or admin visiting login) sees the Student Dashboard
  if (user) {
    return (
      <StudentDashboard
        user={user}
        isAdmin={isAdmin}
        onBackHome={onBackHome}
        onOpenExamPage={onOpenExamPage}
        onOpenAdminLogin={onOpenAdminLogin}
      />
    );
  }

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

  return (
    <main className="min-h-[78vh] bg-slate-50 flex items-center justify-center px-4 py-12 pb-24 lg:pb-12">
      <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 p-7 sm:p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
          <GraduationCap className="h-7 w-7" />
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <img
            src={BRAND_ASSETS.logo}
            alt="Advanced Biology"
            referrerPolicy="no-referrer"
            className="h-6 w-6 rounded-md object-cover bg-black"
          />
          <span className="font-display text-sm font-bold text-slate-700">Advanced Biology</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold text-slate-900">শিক্ষার্থী লগইন</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          অনলাইন MCQ পরীক্ষা, ক্লাস রেজাল্ট ও স্টাডি ম্যাটেরিয়াল দেখতে আপনার Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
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
          className="mt-6 w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 text-sm font-semibold text-white hover:bg-emerald-900 transition cursor-pointer disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" />
          <span>{signingIn ? 'লগইন হচ্ছে...' : 'Google দিয়ে শিক্ষার্থী লগইন'}</span>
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
          className="mt-2 w-full min-h-[40px] rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          হোম পেজে ফিরে যান
        </button>

        {/* Blue Admin Login link at the bottom */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <button
            type="button"
            onClick={onOpenAdminLogin}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
          >
            Admin Login
          </button>
        </div>
      </div>
    </main>
  );
};
