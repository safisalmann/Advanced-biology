import React, { useState } from 'react';
import { Check, Copy, Lock, Shield } from 'lucide-react';
import { firebaseConfig } from '../lib/firebase';
import { sha256Hex } from '../lib/examUtils';

interface AdminSetupGuideProps {
  pinEnabled: boolean;
  onSavePinSettings: (enabled: boolean, hash: string) => Promise<void>;
}

const RULES_PREVIEW = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} { allow read, write: if false; }

    function isVerified() {
      return request.auth != null && request.auth.token.email_verified == true;
    }
    function isAdmin() {
      return isVerified() && request.auth.token.email == 'safisalmann@gmail.com';
    }

    match /exams/{examId} {
      allow get, list: if resource.data.isPublished == true || isAdmin();
      allow create, update, delete: if isAdmin();
    }

    match /results/{resultId} {
      allow get, list: if isAdmin() || (request.auth != null && resource.data.userId == request.auth.uid);
      allow create: if isVerified() && request.resource.data.userId == request.auth.uid;
      allow update: if false;
      allow delete: if isAdmin();
    }

    match /settings/{settingId} {
      allow read, write: if isAdmin();
    }
  }
}`;

export const AdminSetupGuide: React.FC<AdminSetupGuideProps> = ({
  pinEnabled,
  onSavePinSettings,
}) => {
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [savingPin, setSavingPin] = useState(false);
  const [copied, setCopied] = useState<'config' | 'rules' | null>(null);

  const configSnippet = JSON.stringify(
    {
      projectId: firebaseConfig.projectId,
      authDomain: firebaseConfig.authDomain,
      firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
      storageBucket: firebaseConfig.storageBucket,
      apiKey: 'YOUR_FIREBASE_API_KEY',
      appId: 'YOUR_FIREBASE_APP_ID',
    },
    null,
    2,
  );

  const handleCopy = async (kind: 'config' | 'rules', text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(kind);
    window.setTimeout(() => setCopied(null), 2000);
  };

  const handleSetPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg('');
    if (!/^\d{4,6}$/.test(newPin)) {
      setPinMsg('পিন অবশ্যই ৪ থেকে ৬ সংখ্যার হতে হবে।');
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg('উভয় পিন একরকম হয়নি।');
      return;
    }
    setSavingPin(true);
    try {
      const hash = await sha256Hex(newPin);
      await onSavePinSettings(true, hash);
      setNewPin('');
      setConfirmPin('');
      setPinMsg('অ্যাডমিন পিন সফলভাবে সংরক্ষণ ও চালু করা হয়েছে।');
    } catch {
      setPinMsg('পিন সংরক্ষণ করতে সমস্যা হয়েছে।');
    } finally {
      setSavingPin(false);
    }
  };

  const handleDisablePin = async () => {
    setSavingPin(true);
    setPinMsg('');
    try {
      await onSavePinSettings(false, '');
      setPinMsg('অ্যাডমিন পিন লক বন্ধ করা হয়েছে (শুধুমাত্র গুগল অ্যাডমিন লগইন সক্রিয় থাকবে)।');
    } catch {
      setPinMsg('সেটিংস আপডেট করা যায়নি।');
    } finally {
      setSavingPin(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Secondary PIN Lock Manager */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-emerald-800 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-slate-900">অ্যাডমিন পিন লক (অতিরিক্ত নিরাপত্তা)</h3>
              <p className="text-xs text-slate-600 mt-0.5">
                বর্তমান অবস্থা: <strong className={pinEnabled ? 'text-emerald-700' : 'text-slate-700'}>{pinEnabled ? 'চালু আছে' : 'বন্ধ আছে'}</strong> · পিনটি SHA-256 হ্যাশ আকারে Firestore-এ সংরক্ষিত থাকে।
              </p>
            </div>
          </div>
          {pinEnabled && (
            <button
              type="button"
              disabled={savingPin}
              onClick={() => void handleDisablePin()}
              className="min-h-[38px] rounded-lg border border-rose-200 bg-rose-50 px-3 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer shrink-0"
            >
              পিন বন্ধ করুন
            </button>
          )}
        </div>

        <form onSubmit={handleSetPin} className="mt-5 grid gap-3 sm:grid-cols-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">নতুন পিন (৪–৬ সংখ্যা)</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
              placeholder="যেমন: 2026"
              className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">পিন নিশ্চিত করুন</label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
              placeholder="পুনরায় লিখুন"
              className="w-full min-h-[42px] rounded-xl border border-slate-300 px-3 text-sm tabular-nums"
            />
          </div>
          <button
            type="submit"
            disabled={savingPin}
            className="min-h-[42px] rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white hover:bg-emerald-900 cursor-pointer"
          >
            {savingPin ? 'সংরক্ষণ হচ্ছে...' : pinEnabled ? 'পিন পরিবর্তন করুন' : 'পিন চালু করুন'}
          </button>
        </form>
        {pinMsg && <p className="mt-3 text-xs font-medium text-emerald-800">{pinMsg}</p>}
      </div>

      {/* Firebase Config Setup Guide */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-emerald-800 shrink-0" />
          <h3 className="text-base font-bold text-slate-900">
            Firebase কনফিগারেশন ও Vercel ডিপ্লয়মেন্ট নির্দেশনা
          </h3>
        </div>

        <ol className="space-y-2 text-sm text-slate-700 leading-relaxed list-decimal list-inside">
          <li>এই প্রজেক্টটি ইতিমধ্যেই Firebase প্রকল্প <strong>{firebaseConfig.projectId}</strong>-এর সাথে যুক্ত আছে।</li>
          <li>নিজের আলাদা Firebase প্রজেক্ট বা Vercel-এ হোস্ট করতে চাইলে <code>firebase-applet-config.json</code> ফাইলে Firebase Console → Project Settings → Web App কনফিগারেশন কী বসান।</li>
          <li>Firebase Console → Authentication → Settings → <strong>Authorized domains</strong>-এ অবশ্যই <code>advanced-biology.vercel.app</code> যুক্ত করুন (এবং Google Sign-in চালু রাখুন)।</li>
          <li>অ্যাডমিন অ্যাক্সেস শুধুমাত্র <strong>safisalmann@gmail.com</strong> অ্যাকাউন্টের জন্য সীমাবদ্ধ করা হয়েছে।</li>
          <li>ভবিষ্যতে Android APK বানাতে চাইলে Bubblewrap বা Capacitor ব্যবহার করে আপনার ডিপ্লয়েড HTTPS URL (PWA Manifest সহ) র‍্যাপ করুন।</li>
        </ol>

        <div className="relative">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>নমুনা firebase-applet-config.json</span>
            <button
              type="button"
              onClick={() => void handleCopy('config', configSnippet)}
              className="inline-flex items-center gap-1 text-emerald-800 font-medium cursor-pointer"
            >
              {copied === 'config' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied === 'config' ? 'কপি হয়েছে' : 'কপি'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100 font-mono leading-relaxed">
            {configSnippet}
          </pre>
        </div>

        <div className="relative pt-2">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1.5">
            <span>সুরক্ষিত Firestore Security Rules (সংক্ষিপ্ত রূপ · সম্পূর্ণ ফাইল: firestore.rules)</span>
            <button
              type="button"
              onClick={() => void handleCopy('rules', RULES_PREVIEW)}
              className="inline-flex items-center gap-1 text-emerald-800 font-medium cursor-pointer"
            >
              {copied === 'rules' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied === 'rules' ? 'কপি হয়েছে' : 'কপি'}</span>
            </button>
          </div>
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100 font-mono leading-relaxed">
            {RULES_PREVIEW}
          </pre>
        </div>
      </div>
    </div>
  );
};
